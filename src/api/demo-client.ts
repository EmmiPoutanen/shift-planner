/** Typed browser transport with response validation and actionable Finnish errors. */
import {
  bootstrapResponseSchema,
  errorResponseSchema,
  previewResponseSchema,
  sessionDataSchema,
  type BootstrapCommand,
  type BootstrapResponse,
  type DemoCommand,
  type MutationCommand,
  type PreviewCommand,
  type PreviewResponse,
  type SessionData,
} from "./demo-contract";

/** HTTP failure retaining its status for session-expiry and conflict recovery. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Extract an error message safely from an unknown caught value. */
export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Tietoja ei voitu käsitellä. Yritä hetken kuluttua uudelleen.";
}

/** Read the session or POST a command, validating its corresponding response shape. */
export function requestDemo(): Promise<SessionData>;
export function requestDemo(body: BootstrapCommand): Promise<BootstrapResponse>;
export function requestDemo(body: PreviewCommand): Promise<PreviewResponse>;
export function requestDemo(body: MutationCommand): Promise<SessionData>;
export async function requestDemo(
  body?: DemoCommand,
): Promise<SessionData | BootstrapResponse | PreviewResponse> {
  let response: Response;
  try {
    response = await fetch(
      "/api/demo",
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : { cache: "no-store" },
    );
  } catch {
    throw new Error(
      "Yhteys katkesi. Tarkista yhteys ja päivitä tiedot ennen uutta yritystä.",
    );
  }
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      "Palvelimen vastausta ei voitu käsitellä. Päivitä tiedot ja yritä uudelleen.",
    );
  }
  if (!response.ok) {
    const parsed = errorResponseSchema.safeParse(result);
    throw new ApiError(
      parsed.success ? parsed.data.error : "Tietoja ei voitu ladata.",
      response.status,
    );
  }
  const schema =
    body?.type === "bootstrap"
      ? bootstrapResponseSchema
      : body?.type === "preview"
        ? previewResponseSchema
        : sessionDataSchema;
  const parsed = schema.safeParse(result);
  if (!parsed.success) {
    throw new Error(
      "Palvelimen vastausta ei voitu käsitellä. Päivitä tiedot ja yritä uudelleen.",
    );
  }
  return parsed.data;
}
