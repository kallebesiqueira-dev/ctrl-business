import { defineConfig, devices } from "@playwright/test";

/* Screenshot capture against the already-running dev server on 4455. */
export default defineConfig({
  testDir: "./tests",
  testMatch: "screenshots.spec.ts",
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:4455",
    ...devices["Desktop Chrome"],
  },
});
