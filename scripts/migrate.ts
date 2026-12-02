/** Explicit migration entry point; load Next.js env files before validating DB settings. */
import nextEnv from "@next/env";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client/node";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { databaseConfig } from "../src/server/config";
nextEnv.loadEnvConfig(process.cwd());
/** Prepare local storage if needed, apply committed migrations, and always close the client. */
async function main() {
  const config = databaseConfig();
  if (config.url.startsWith("file:"))
    await mkdir(dirname(fileURLToPath(config.url)), { recursive: true });
  const client = createClient(config);
  try {
    await migrate(drizzle(client), { migrationsFolder: "drizzle" });
    console.log("Database migrations applied.");
  } finally {
    client.close();
  }
}
main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Migration failed");
  process.exitCode = 1;
});
