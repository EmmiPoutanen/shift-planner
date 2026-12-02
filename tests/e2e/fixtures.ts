/** Reset shared database state before each sequential browser test. */
import { test as base, expect } from "@playwright/test";
import { createClient } from "@libsql/client/node";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const test = base.extend<{ resetDatabase: void }>({
  resetDatabase: [
    async ({}, runTest) => {
      const directory = process.env.SHIFT_PLANNER_E2E_DIR;
      if (!directory)
        throw new Error("Missing isolated E2E database directory.");
      // Never use DATABASE_URL: it may point to a developer's real demo data.
      const client = createClient({
        url: pathToFileURL(join(directory, "demo.db")).href,
      });
      try {
        // Keep production limits active, but prevent earlier tests consuming them.
        await client.batch(
          ["DELETE FROM demo_sessions", "DELETE FROM demo_guard"],
          "write",
        );
      } finally {
        client.close();
      }
      await runTest();
    },
    { auto: true },
  ],
});

export { expect };
