import { afterEach, describe, expect, it } from "vitest";
import { authBaseURL, trustedOrigins } from "@/lib/auth";

const ENV_KEYS = [
  "APP_URL",
  "BETTER_AUTH_URL",
  "NEXT_PUBLIC_APP_URL",
  "VERCEL_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
] as const;
const ORIGINAL = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = ORIGINAL[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("Better Auth production origins", () => {
  it("includes localhost and normalized Vercel origins without duplicates", () => {
    process.env.APP_URL = "https://business.ctrlagency.dev/";
    process.env.BETTER_AUTH_URL = "https://business.ctrlagency.dev";
    process.env.NEXT_PUBLIC_APP_URL = "https://business.ctrlagency.dev";
    process.env.VERCEL_URL = "ctrl-business.vercel.app";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "business.ctrlagency.dev";

    const origins = trustedOrigins();
    expect(origins).toContain("http://localhost:3000");
    expect(origins).toContain("https://business.ctrlagency.dev");
    expect(origins).toContain("https://ctrl-business.vercel.app");
    expect(origins).toContain("https://*.vercel.app");
    expect(origins.filter((origin) => origin === "https://business.ctrlagency.dev")).toHaveLength(1);
  });

  it("prefers BETTER_AUTH_URL, then APP_URL, then the Vercel production host", () => {
    delete process.env.BETTER_AUTH_URL;
    delete process.env.APP_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "ctrl-business.vercel.app";
    expect(authBaseURL()).toBe("https://ctrl-business.vercel.app");

    process.env.APP_URL = "https://business.ctrlagency.dev";
    expect(authBaseURL()).toBe("https://business.ctrlagency.dev");

    process.env.BETTER_AUTH_URL = "https://auth.ctrlagency.dev";
    expect(authBaseURL()).toBe("https://auth.ctrlagency.dev");
  });
});
