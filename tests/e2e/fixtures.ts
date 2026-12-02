/** Reset shared database state before each sequential browser test. */
import { test as base, expect } from "@playwright/test";
import { resetDatabase } from "./reset-database";

export const test = base.extend<{ resetDatabase: void }>({
  resetDatabase: [
    async ({}, runTest) => {
      const directory = process.env.SHIFT_PLANNER_E2E_DIR;
      if (!directory)
        throw new Error("Missing isolated E2E database directory.");
      // Never use DATABASE_URL: it may point to a developer's real demo data.
      await resetDatabase(directory);
      await runTest();
    },
    { auto: true },
  ],
});

export { expect };
