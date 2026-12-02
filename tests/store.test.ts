/** Real SQLite integration tests; each test owns a temporary migrated database. */
import { beforeEach, afterEach, describe, it, expect } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { migrate } from "drizzle-orm/libsql/migrator";
import { DemoStore } from "../src/server/store";
import { readBody } from "../src/server/http";
import { TODAY, type Snapshot } from "../src/domain/model";
let folder: string, store: DemoStore;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "shift-planner-test-"));
  store = new DemoStore({ url: pathToFileURL(join(folder, "test.db")).href });
  await migrate(store.db, { migrationsFolder: "drizzle" });
});
afterEach(async () => {
  store.close();
  await rm(folder, { recursive: true, force: true });
});
const absence = {
  type: "absence" as const,
  absence: {
    id: "test",
    employeeId: "employee-0",
    date: TODAY,
    start: 0,
    end: 1440,
    fullDay: true,
  },
};
/** Seed ordered expired records without consuming the session-creation quota. */
async function seedExpiredSessions(snapshot: Snapshot, count: number) {
  const serialized = JSON.stringify(snapshot);
  await store.client.batch(
    Array.from({ length: count }, (_, index) => ({
      sql: "INSERT INTO demo_sessions VALUES(?,?,0,1,?)",
      args: [`expired-${index}`, serialized, index + 2],
    })),
    "write",
  );
}
/** Compare persisted data, including metadata that session responses do not expose. */
async function databaseState() {
  const [sessions, guard] = await store.client.batch(
    [
      "SELECT * FROM demo_sessions ORDER BY token_hash",
      "SELECT * FROM demo_guard ORDER BY id",
    ],
    "read",
  );
  return { sessions: sessions.rows, guard: guard.rows };
}
describe("database-backed session guarantees", () => {
  it("reapplies the same migrations safely", async () => {
    await migrate(store.db, { migrationsFolder: "drizzle" });
    expect((await store.bootstrap()).revision).toBe(0);
  });
  it("isolates visitors, preserves reloads, and reset increments revision", async () => {
    const a = await store.bootstrap(),
      b = await store.bootstrap();
    await store.apply(a.token, 0, absence);
    expect((await store.read(b.token)).snapshot.absences).toHaveLength(0);
    expect((await store.bootstrap(a.token)).revision).toBe(1);
    const reset = await store.apply(a.token, 1, { type: "reset" });
    expect(reset.revision).toBe(2);
    expect(reset.snapshot.absences).toHaveLength(0);
    await expect(store.apply(a.token, 1, absence)).rejects.toMatchObject({
      status: 409,
    });
    await expect(store.read("someone-elses-token")).rejects.toMatchObject({
      status: 401,
    });
  });
  it("rejects forged ineligible replacements at the persistence boundary", async () => {
    const a = await store.bootstrap();
    await store.apply(a.token, 0, absence);
    await expect(
      store.apply(a.token, 1, {
        type: "assign",
        id: "job-2-0-0",
        employeeId: "employee-8",
      }),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      store.apply(a.token, 1, {
        type: "assign",
        id: "job-2-0-0",
        employeeId: "not-an-employee",
      }),
    ).rejects.toMatchObject({ status: 409 });
    const current = await store.read(a.token);
    expect(current.revision).toBe(1);
    expect(
      current.snapshot.jobs.find((j) => j.id === "job-2-0-0")?.status,
    ).toBe("unresolved");
  });
  it("does not write on reads or valid bootstrap", async () => {
    const a = await store.bootstrap();
    const before = await databaseState();
    await store.read(a.token);
    await store.bootstrap(a.token);
    expect(await databaseState()).toEqual(before);
  });
  it("sets a two-hour absolute lifetime without renewal on reload, mutation or reset", async () => {
    const session = await store.bootstrap();
    const initial = (await databaseState()).sessions[0];
    expect(Number(initial.expires_at) - Number(initial.created_at)).toBe(
      2 * 60 * 60 * 1000,
    );
    expect(session.expiresAt).toBe(Number(initial.expires_at));

    // Age the session so an accidental renewal cannot equal its original expiry.
    await store.client.execute(
      "UPDATE demo_sessions SET created_at=created_at-60000,expires_at=expires_at-60000",
    );
    const expiresAt = session.expiresAt - 60000;
    expect((await store.read(session.token)).expiresAt).toBe(expiresAt);
    expect(await store.bootstrap(session.token)).toMatchObject({
      token: session.token,
      fresh: false,
      expiresAt,
    });
    expect((await store.apply(session.token, 0, absence)).expiresAt).toBe(
      expiresAt,
    );
    expect(
      (await store.apply(session.token, 1, { type: "reset" })).expiresAt,
    ).toBe(expiresAt);
    expect((await databaseState()).sessions[0]).toMatchObject({
      created_at: Number(initial.created_at) - 60000,
      expires_at: expiresAt,
    });
  });
  it("rejects duplicate and invalid writes without partial changes", async () => {
    const a = await store.bootstrap();
    await expect(
      store.apply(a.token, 0, {
        ...absence,
        absence: { ...absence.absence, start: 700, end: 600, fullDay: false },
      }),
    ).rejects.toThrow();
    expect((await store.read(a.token)).revision).toBe(0);
    await store.apply(a.token, 0, absence);
    await expect(store.apply(a.token, 0, absence)).rejects.toMatchObject({
      status: 409,
    });
    expect((await store.read(a.token)).snapshot.absences).toHaveLength(1);
  });
  it("protects competing revisions across independent clients", async () => {
    const a = await store.bootstrap(),
      other = new DemoStore({
        url: pathToFileURL(join(folder, "test.db")).href,
      });
    try {
      const results = await Promise.allSettled([
        store.apply(a.token, 0, absence),
        other.apply(a.token, 0, { type: "reset" }),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect((await store.read(a.token)).revision).toBe(1);
      expect(results.find((r) => r.status === "rejected")).toMatchObject({
        reason: { status: 409 },
      });
    } finally {
      other.close();
    }
  });
  it.each([
    { start: 0, end: 1440, fullDay: true },
    { start: 540, end: 570, fullDay: false },
  ])(
    "rejects the same absence at a fresh revision: $start–$end",
    async (interval) => {
      const session = await store.bootstrap(),
        command = { ...absence, absence: { ...absence.absence, ...interval } };
      const saved = await store.apply(session.token, 0, command);
      await expect(
        store.apply(session.token, saved.revision, {
          ...command,
          absence: { ...command.absence, id: "retry", fullDay: false },
        }),
      ).rejects.toMatchObject({
        status: 400,
        message: "Sama poissaolo on jo kirjattu.",
      });
      expect(await store.read(session.token)).toEqual(saved);
    },
  );
  it("rejects expired reads and writes, then replaces an expired session on bootstrap", async () => {
    const a = await store.bootstrap();
    await store.client.execute(
      "UPDATE demo_sessions SET created_at=1,expires_at=2",
    );
    const expired = await databaseState();
    await expect(store.read(a.token)).rejects.toMatchObject({ status: 401 });
    await expect(
      store.apply(a.token, 0, { type: "reset" }),
    ).rejects.toMatchObject({ status: 401 });
    expect(await databaseState()).toEqual(expired);
    const b = await store.bootstrap(a.token);
    expect(b.fresh).toBe(true);
    expect(b.token).not.toBe(a.token);
    expect(
      (await store.client.execute("SELECT count(*) AS n FROM demo_sessions"))
        .rows[0].n,
    ).toBe(1);
  });
  it("cleans at most twenty expired sessions per creation and preserves live sessions", async () => {
    const live = await store.bootstrap();
    await seedExpiredSessions(live.snapshot, 21);
    const created = await store.bootstrap();
    expect(created.fresh).toBe(true);
    const remaining = await store.client.execute(
      "SELECT token_hash FROM demo_sessions WHERE created_at=1 ORDER BY expires_at",
    );
    expect(remaining.rows).toEqual([{ token_hash: "expired-20" }]);
    expect(await store.read(live.token)).toEqual({
      snapshot: live.snapshot,
      revision: live.revision,
      expiresAt: live.expiresAt,
    });
    expect((await databaseState()).sessions).toHaveLength(3);
  });
  it("limits creation without blocking existing visitors", async () => {
    const a = await store.bootstrap();
    await store.client.execute("UPDATE demo_guard SET count=10");
    await expect(store.bootstrap()).rejects.toMatchObject({ status: 429 });
    expect((await store.bootstrap(a.token)).fresh).toBe(false);
    expect((await store.apply(a.token, 0, { type: "reset" })).revision).toBe(1);
  });
  it("enforces capacity under simultaneous creation", async () => {
    const url = pathToFileURL(join(folder, "test.db")).href,
      capped = new DemoStore({ url }, { sessions: 1, creation: 10 }),
      capped2 = new DemoStore({ url }, { sessions: 1, creation: 10 });
    try {
      const results = await Promise.allSettled([
        capped.bootstrap(),
        capped2.bootstrap(),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(
        (await store.client.execute("SELECT count(*) AS n FROM demo_sessions"))
          .rows[0].n,
      ).toBe(1);
    } finally {
      capped.close();
      capped2.close();
    }
  });
  it("enforces SQL JSON, size and singleton constraints", async () => {
    await expect(
      store.client.execute(
        "INSERT INTO demo_sessions VALUES('bad','not json',0,1,2)",
      ),
    ).rejects.toThrow();
    await expect(
      store.client.execute("INSERT INTO demo_guard VALUES(2,0,0)"),
    ).rejects.toThrow();
    await expect(
      store.client.execute({
        sql: "INSERT INTO demo_sessions VALUES('huge',?,0,1,2)",
        args: [JSON.stringify({ blob: "x".repeat(262144) })],
      }),
    ).rejects.toThrow();
  });
  it.each([
    { stage: "session insertion", table: "demo_sessions", event: "INSERT" },
    { stage: "creation counter update", table: "demo_guard", event: "UPDATE" },
  ])(
    "rolls back session creation and cleanup when $stage fails",
    async ({ table, event }) => {
      const live = await store.bootstrap();
      await seedExpiredSessions(live.snapshot, 1);
      const before = await databaseState();
      await store.client.execute(
        `CREATE TRIGGER reject_write BEFORE ${event} ON ${table} BEGIN SELECT RAISE(ABORT, 'test failure'); END`,
      );
      await expect(store.bootstrap()).rejects.toThrow("test failure");
      expect(await databaseState()).toEqual(before);
      // A failed creation must release its transaction and leave the store usable.
      await store.client.execute("DROP TRIGGER reject_write");
      expect((await store.bootstrap()).fresh).toBe(true);
    },
  );
  it("bounds writer contention and releases transactions", async () => {
    const independent = new DemoStore({
      url: pathToFileURL(join(folder, "test.db")).href,
    });
    const tx = await independent.client.transaction("write");
    try {
      await expect(store.bootstrap()).rejects.toMatchObject({ status: 503 });
    } finally {
      await tx.rollback();
      tx.close();
      independent.close();
    }
    expect((await store.bootstrap()).fresh).toBe(true);
  });
  it("bounds contention during scheduling writes and permits retry after release", async () => {
    const session = await store.bootstrap();
    const independent = new DemoStore({
      url: pathToFileURL(join(folder, "test.db")).href,
    });
    const tx = await independent.client.transaction("write");
    try {
      await expect(
        store.apply(session.token, 0, absence),
      ).rejects.toMatchObject({ status: 503 });
    } finally {
      await tx.rollback();
      tx.close();
      independent.close();
    }
    expect((await store.read(session.token)).revision).toBe(0);
    expect((await store.apply(session.token, 0, absence)).revision).toBe(1);
  });
  it("accepts the external request host without trusting a different origin", async () => {
    const make = (origin: string) =>
      new Request("http://localhost:3000/api/demo", {
        method: "POST",
        headers: {
          host: "127.0.0.1:3000",
          origin,
          "content-type": "application/json",
        },
        body: "{}",
      });
    await expect(readBody(make("http://127.0.0.1:3000"))).resolves.toEqual({});
    await expect(readBody(make("http://example.com"))).rejects.toMatchObject({
      status: 403,
    });
  });
  it("enforces body size and origin before accepting input", async () => {
    const valid = (body: string, origin = "http://localhost:3000") =>
      new Request("http://localhost:3000/api/demo", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body,
      });
    await expect(
      readBody(valid(JSON.stringify({ text: "x".repeat(17000) }))),
    ).rejects.toMatchObject({ status: 413 });
    await expect(
      readBody(valid("{}", "http://example.com")),
    ).rejects.toMatchObject({ status: 403 });
    await expect(readBody(valid("{"))).rejects.toMatchObject({ status: 400 });
  });
});
