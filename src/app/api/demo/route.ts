/** Session-scoped demo endpoint for bootstrap, absence previews, and scheduling writes. */
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import {
  commandSchema,
  type SessionData,
  type BootstrapResponse,
  type PreviewResponse,
} from "@/api/demo-contract";
import { getStore, COOKIE } from "@/server/store";
import { readBody, errorResponse } from "@/server/http";
import { DomainError, assertEditableDate } from "@/domain/model";
import { absenceImpact } from "@/domain/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Prevent caches from retaining successful session responses. */
function json(value: unknown) {
  return Response.json(value, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** Return the cookie-owned session without creating or extending it. */
export async function GET() {
  try {
    const token = (await cookies()).get(COOKIE)?.value;
    if (!token) {
      throw new DomainError("Avaa demo uudelleen.", 401);
    }
    return json((await getStore().read(token)) satisfies SessionData);
  } catch (error) {
    return errorResponse(error);
  }
}

/** Validate commands, manage the session cookie, and delegate writes to the store. */
export async function POST(request: Request) {
  try {
    const action = commandSchema.parse(await readBody(request));
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    const store = getStore();

    if (action.type === "bootstrap") {
      const { token: newToken, ...data } = await store.bootstrap(token);
      jar.set(COOKIE, newToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: Math.max(1, Math.floor((data.expiresAt - Date.now()) / 1000)),
      });
      return json(data satisfies BootstrapResponse);
    }

    if (!token) {
      throw new DomainError("Demoistunto on vanhentunut. Avaa uusi demo.", 401);
    }

    if (action.type === "preview") {
      assertEditableDate(action.absence.date);
      const current = await store.read(token);
      if (current.revision !== action.revision) {
        throw new DomainError("Aikataulu on muuttunut. Päivitä tiedot.", 409);
      }
      return json({
        impact: absenceImpact(current.snapshot, {
          ...action.absence,
          id: randomUUID(),
        }),
      } satisfies PreviewResponse);
    }

    return json(
      (await store.apply(
        token,
        action.revision,
        action.type === "absence"
          ? {
              type: "absence",
              absence: { ...action.absence, id: randomUUID() },
            }
          : action,
      )) satisfies SessionData,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
