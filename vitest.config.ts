/** Unit/integration test discovery; browser workflows run separately in Playwright. */
import { defineConfig } from "vitest/config";
export default defineConfig({
  test: { include: ["tests/*.test.ts"], fileParallelism: false },
});
