/** Run the production app for browser tests with a migrated, disposable SQLite database. */
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { DemoStore } from "../src/server/store";
import { migrate } from "drizzle-orm/libsql/migrator";
const dir = process.env.SHIFT_PLANNER_E2E_DIR;
if (!dir) throw new Error("Run the E2E server through Playwright.");
await mkdir(dir);
const url = pathToFileURL(join(dir, "demo.db")).href;
const store = new DemoStore({ url });
await migrate(store.db, { migrationsFolder: "drizzle" });
store.close();
const child = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3100",
  ],
  { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } },
);
for (const signal of ["SIGTERM", "SIGINT"] as const)
  process.on(signal, () => child.kill(signal));
child.on("exit", async (code) => {
  await rm(dir, { recursive: true, force: true });
  process.exitCode = code ?? 0;
});
