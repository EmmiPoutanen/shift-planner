/** Request boundary checks and consistent, sanitized HTTP error responses. */
import { z } from "zod";
import { DomainError } from "../domain/model";

/** Require same-origin JSON and cap the streamed body at 16 KiB before parsing. */
export async function readBody(request: Request) {
  const externalUrl = new URL(request.url);
  externalUrl.host = request.headers.get("host") ?? externalUrl.host;
  const forwardedProtocol = request.headers.get("x-forwarded-proto");
  if (forwardedProtocol === "https" || forwardedProtocol === "http") {
    externalUrl.protocol = forwardedProtocol + ":";
  }
  if (request.headers.get("origin") !== externalUrl.origin) {
    throw new DomainError("Pyyntö ei ole sallittu.", 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new DomainError("Virheellinen sisältötyyppi.", 415);
  }
  const reader = request.body?.getReader();
  if (!reader) {
    throw new DomainError("Pyynnön sisältö puuttuu.");
  }
  let length = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      length += value.length;
      if (length > 16384) {
        await reader.cancel();
        throw new DomainError("Pyyntö on liian suuri.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new DomainError("Pyynnön sisältö on virheellinen.");
  }
}

/** Map expected failures to HTTP feedback; keep unexpected error details server-side. */
export function errorResponse(error: unknown) {
  if (error instanceof z.ZodError) {
    return Response.json(
      { error: "Tarkista syöttämäsi tiedot ja aikaväli." },
      { status: 400 },
    );
  }
  if (error instanceof DomainError) {
    return Response.json(
      { error: error.message },
      {
        status: error.status,
        headers: error.status === 429 ? { "Retry-After": "60" } : {},
      },
    );
  }
  console.error(
    "Demo operation failed",
    error instanceof Error ? error.name : "UnknownError",
  );
  return Response.json(
    { error: "Tietoja ei voitu käsitellä. Yritä hetken kuluttua uudelleen." },
    { status: 500 },
  );
}
