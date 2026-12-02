/** Server database configuration shared by the application and migration script. */
import { z } from "zod";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** Validate environment settings and resolve local file URLs from the working directory. */
export function databaseConfig() {
  const config = z
    .object({
      DATABASE_URL: z.string().min(1),
      DATABASE_AUTH_TOKEN: z.string().optional(),
      VERCEL: z.string().optional(),
    })
    .parse(process.env);
  const local = config.DATABASE_URL.startsWith("file:");
  if (config.VERCEL && local) {
    throw new Error("Vercel requires a hosted DATABASE_URL.");
  }
  if (
    !local &&
    (!config.DATABASE_URL.startsWith("libsql://") ||
      !config.DATABASE_AUTH_TOKEN)
  ) {
    throw new Error(
      "Hosted libSQL requires DATABASE_URL and DATABASE_AUTH_TOKEN.",
    );
  }
  return {
    url: local
      ? pathToFileURL(resolve(config.DATABASE_URL.slice(5))).href
      : config.DATABASE_URL,
    authToken: local ? undefined : config.DATABASE_AUTH_TOKEN,
  };
}
