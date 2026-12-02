/** Client transport, response validation, recovery statuses, and compile-time API contracts. */
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { requestDemo, ApiError, errorMessage } from "../src/api/demo-client";
import type {
  BootstrapResponse,
  PreviewResponse,
  SessionData,
  SchedulingAction,
} from "../src/api/demo-contract";
import { createFixture } from "../src/demo/fixture";

const session: SessionData = {
  snapshot: createFixture(),
  revision: 3,
  expiresAt: 2000000000000,
};
/** Stub one JSON response and return the fetch spy for request assertions. */
function respond(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(body, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
afterEach(() => vi.unstubAllGlobals());

describe("demo client contract", () => {
  it("reads validated session data without a mutation", async () => {
    const fetchMock = respond(session);
    const result = requestDemo();
    expectTypeOf(result).toEqualTypeOf<Promise<SessionData>>();
    expect(await result).toEqual(session);
    expect(fetchMock).toHaveBeenCalledWith("/api/demo", { cache: "no-store" });
  });
  it("distinguishes bootstrap and preview responses from mutation results", async () => {
    respond({ ...session, fresh: true });
    const bootstrap = requestDemo({ type: "bootstrap" });
    expectTypeOf(bootstrap).toEqualTypeOf<Promise<BootstrapResponse>>();
    expect((await bootstrap).fresh).toBe(true);
    respond({ impact: [{ id: "job-2-0-0", reason: "absence" }] });
    const preview = requestDemo({
      type: "preview",
      revision: 3,
      absence: {
        employeeId: "employee-0",
        date: "2026-12-02",
        start: 540,
        end: 570,
        fullDay: false,
      },
    });
    expectTypeOf(preview).toEqualTypeOf<Promise<PreviewResponse>>();
    expect((await preview).impact[0].reason).toBe("absence");
    const fetchMock = respond(session);
    const mutation = requestDemo({
      type: "assign",
      revision: 3,
      id: "job-2-0-0",
      employeeId: "employee-7",
    });
    expectTypeOf(mutation).toEqualTypeOf<Promise<SessionData>>();
    expect(await mutation).toEqual(session);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      type: "assign",
      revision: 3,
      id: "job-2-0-0",
      employeeId: "employee-7",
    });
  });
  it.each([401, 409, 429, 503])(
    "preserves HTTP status %i for recovery decisions",
    async (status) => {
      respond({ error: "Palvelu on varattu." }, status);
      await expect(requestDemo()).rejects.toMatchObject({
        name: "ApiError",
        message: "Palvelu on varattu.",
        status,
      });
    },
  );
  it("keeps HTTP errors typed even if their body has an unexpected shape", async () => {
    respond({ unexpected: true }, 503);
    await expect(requestDemo()).rejects.toBeInstanceOf(ApiError);
  });
  it.each([
    { revision: 3 },
    { ...session, snapshot: {} },
    { ...session, revision: "3" },
  ])("rejects malformed success payloads", async (body) => {
    respond(body);
    await expect(requestDemo()).rejects.toThrow(
      "Palvelimen vastausta ei voitu käsitellä",
    );
  });
  it("rejects an unknown impact reason in a preview response", async () => {
    respond({ impact: [{ id: "job-2-0-0", reason: "unexpected" }] });
    await expect(
      requestDemo({
        type: "preview",
        revision: 3,
        absence: {
          employeeId: "employee-0",
          date: "2026-12-02",
          start: 540,
          end: 570,
          fullDay: false,
        },
      }),
    ).rejects.toThrow("Palvelimen vastausta ei voitu käsitellä");
  });
  it("validates the specific response envelope for bootstrap and preview", async () => {
    respond(session);
    await expect(requestDemo({ type: "bootstrap" })).rejects.toThrow(
      "Palvelimen vastausta",
    );
    await expect(
      requestDemo({
        type: "preview",
        revision: 3,
        absence: {
          employeeId: "employee-0",
          date: "2026-12-02",
          start: 0,
          end: 1440,
          fullDay: true,
        },
      }),
    ).rejects.toThrow("Palvelimen vastausta");
  });
  it("reports malformed JSON and network failures explicitly", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not json")));
    await expect(requestDemo()).rejects.toThrow(
      "Palvelimen vastausta ei voitu käsitellä",
    );
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));
    await expect(requestDemo()).rejects.toThrow("Yhteys katkesi");
    expect(errorMessage(null)).toContain("Tietoja ei voitu käsitellä");
    expect(errorMessage(new Error("known"))).toBe("known");
  });
});

// Typecheck-only examples: invalid commands must remain compile errors.
function invalidCommands() {
  // @ts-expect-error assignment requires an employee ID
  void requestDemo({ type: "assign", revision: 3, id: "job" });
  // @ts-expect-error callers cannot send snapshots as commands
  void requestDemo({ type: "replace", snapshot: session.snapshot });
  // @ts-expect-error UI scheduling actions retain required assignment fields
  const action: SchedulingAction = { type: "assign", id: "job" };
  return action;
}
void invalidCommands;
