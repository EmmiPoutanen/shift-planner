/** Chromium workflow tests against a production server with an isolated test database. */
import { defineConfig, devices } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Inherited by the server and workers, including when workers reload this config.
process.env.SHIFT_PLANNER_E2E_DIR ??= join(
  tmpdir(),
  `shift-planner-e2e-${randomUUID()}`,
);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // The automatic fixture resets the shared database between tests.
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
    viewport: { width: 1512, height: 1100 },
  },
  webServer: {
    command: "node --import tsx scripts/e2e-server.ts",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    timeout: 60000,
  },
  timeout: 30000,
});
