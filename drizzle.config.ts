/** Drizzle Kit schema/migration paths and local or hosted libSQL credentials. */
import { defineConfig } from "drizzle-kit";
export default defineConfig({
  schema: "./src/server/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "file:./data/demo.db",
    authToken: process.env.DATABASE_AUTH_TOKEN,
  },
});
