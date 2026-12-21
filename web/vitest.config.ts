import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    env: {
      // Deterministic secret for crypto/token tests only.
      BETTER_AUTH_SECRET: "test-secret-for-unit-tests-only",
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
});
