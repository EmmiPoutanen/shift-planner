/** Clear only the disposable browser-test database before starting another test. */
import { createClient } from "@libsql/client/node";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function resetDatabase(directory: string) {
  const client = createClient({
    url: pathToFileURL(join(directory, "demo.db")).href,
    // The app server can still be releasing a lock from the previous test.
    // Wait for brief contention, but fail setup if the lock persists.
    timeout: 5000,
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
}
