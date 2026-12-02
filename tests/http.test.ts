/** Unexpected failures remain private while server logs identify database failures. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { LibsqlError } from "@libsql/client/node";
import { z } from "zod";
import { DomainError } from "../src/domain/model";
import { errorResponse } from "../src/server/http";

afterEach(() => vi.restoreAllMocks());

describe("server error diagnostics", () => {
  it("logs database codes and HTTP status without messages, queries or credentials", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const cause = Object.assign(new Error("Bearer private-token"), {
      status: 401,
    });
    const databaseError = new LibsqlError(
      "private-url and private-query",
      "SERVER_ERROR",
      undefined,
      undefined,
      cause,
    );
    const response = errorResponse(
      new Error("private-query parameters", { cause: databaseError }),
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "Tietoja ei voitu käsitellä. Yritä hetken kuluttua uudelleen.",
    });
    expect(log).toHaveBeenCalledWith("Demo operation failed", [
      { name: "Error" },
      { name: "LibsqlError", code: "SERVER_ERROR" },
      { name: "Error", status: 401 },
    ]);
    expect(JSON.stringify(log.mock.calls)).not.toContain("private-");
  });

  it("logs SQLite error codes without exposing the failed SQL", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    errorResponse(new LibsqlError("private-query", "SQLITE_ERROR"));
    expect(log).toHaveBeenCalledWith("Demo operation failed", [
      { name: "LibsqlError", code: "SQLITE_ERROR" },
    ]);
  });

  it("bounds cyclic causes and omits unstructured diagnostic values", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("private-message"), {
      name: "private-name/with-url",
      code: "private-token/with-url",
      status: "private-status",
    });
    error.cause = error;
    errorResponse(error);
    expect(log).toHaveBeenCalledWith("Demo operation failed", [
      { name: "UnknownError" },
      { name: "UnknownError" },
      { name: "UnknownError" },
      { name: "UnknownError" },
    ]);
  });

  it("handles non-error failures without logging arbitrary values", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(errorResponse("private-token").status).toBe(500);
    expect(log).toHaveBeenCalledWith("Demo operation failed", [
      { name: "UnknownError" },
    ]);
  });

  it("preserves validation and expected domain responses without error logs", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const validation = z.string().safeParse(42);
    if (validation.success) throw new Error("Expected invalid input");
    expect(errorResponse(validation.error).status).toBe(400);
    const response = errorResponse(new DomainError("Yritä uudelleen.", 429));
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(await response.json()).toEqual({ error: "Yritä uudelleen." });
    expect(log).not.toHaveBeenCalled();
  });
});
