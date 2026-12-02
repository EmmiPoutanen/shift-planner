/** Browser-test setup must tolerate brief locks from the separate application server. */
import { afterEach, beforeEach, expect, it } from "vitest";
import { createClient, type Client } from "@libsql/client/node";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { resetDatabase } from "./e2e/reset-database";

let directory: string, client: Client;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "shift-planner-reset-"));
  client = createClient({
    url: pathToFileURL(join(directory, "demo.db")).href,
  });
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.batch([
    "INSERT INTO demo_sessions VALUES('session','{}',0,1,2)",
    "INSERT INTO demo_guard VALUES(1,0,1)",
  ]);
});

afterEach(async () => {
  client.close();
  await rm(directory, { recursive: true, force: true });
});

async function counts() {
  const rows = await client.batch([
    "SELECT count(*) AS n FROM demo_sessions",
    "SELECT count(*) AS n FROM demo_guard",
  ]);
  return rows.map((result) => Number(result.rows[0].n));
}

it("clears sessions and their creation quota", async () => {
  await resetDatabase(directory);
  expect(await counts()).toEqual([0, 0]);
});

it("waits for another process's writer lock before clearing both tables", async () => {
  const transaction = await client.transaction("write");
  // SQLite calls are synchronous, so the reset needs its own process while this
  // process controls the lock, just as Playwright and Next.js do in the suite.
  const moduleUrl = new URL("./e2e/reset-database.ts", import.meta.url).href;
  const child = spawn(
    process.execPath,
    [
      "--import",
      "tsx",
      "--input-type=module",
      "-e",
      `import { resetDatabase } from ${JSON.stringify(moduleUrl)};
       process.once('message', async () => {
         process.send('started');
         try {
           await resetDatabase(process.argv[1]);
           process.send({ ok: true });
         } catch (error) {
           process.send({ error: error.code ?? error.message });
         } finally {
           process.disconnect();
         }
       });
       process.send('ready');`,
      directory,
    ],
    { stdio: ["ignore", "ignore", "inherit", "ipc"] },
  );
  const exited = once(child, "exit");
  let outcome: unknown;
  child.on("message", (message) => {
    if (typeof message === "object") outcome = message;
  });
  try {
    await once(child, "message");
    const started = once(child, "message");
    child.send("reset");
    await started;
    await setTimeout(200);
    expect(outcome).toBeUndefined();
    await transaction.commit();
    await exited;
    expect(outcome).toEqual({ ok: true });
    expect(await counts()).toEqual([0, 0]);
  } finally {
    if (!transaction.closed) await transaction.rollback();
    transaction.close();
    if (child.exitCode === null) child.kill();
    await exited;
  }
});

it("propagates reset errors and rolls back earlier deletes", async () => {
  await client.execute(
    "CREATE TRIGGER reject_cleanup BEFORE DELETE ON demo_guard BEGIN SELECT RAISE(ABORT, 'cleanup failed'); END",
  );
  await expect(resetDatabase(directory)).rejects.toThrow("cleanup failed");
  expect(await counts()).toEqual([1, 1]);
  await client.execute("DROP TRIGGER reject_cleanup");
  await resetDatabase(directory);
  expect(await counts()).toEqual([0, 0]);
});

it("fails when a writer lock persists and permits a later reset", async () => {
  const transaction = await client.transaction("write");
  try {
    await expect(resetDatabase(directory)).rejects.toMatchObject({
      code: "SQLITE_BUSY",
    });
  } finally {
    await transaction.rollback();
    transaction.close();
  }
  expect(await counts()).toEqual([1, 1]);
  await resetDatabase(directory);
  expect(await counts()).toEqual([0, 0]);
}, 10000);
