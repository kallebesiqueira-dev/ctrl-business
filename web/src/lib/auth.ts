import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, schema } from "@/db";
import { provisionOrganizationForUser } from "@/server/onboarding";

function normalizeOrigin(value: string | undefined): string | null {
  const trimmed = value?.trim().replace(/\/$/, "");
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return `https://${trimmed}`;
}

export function authBaseURL(): string | undefined {
  return (
    process.env.BETTER_AUTH_URL ||
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined)
  );
}

export function trustedOrigins(): string[] {
  const origins = [
    "http://localhost:3000",
    "http://localhost:4455",
    "http://localhost:4456",
    normalizeOrigin(process.env.APP_URL),
    normalizeOrigin(process.env.BETTER_AUTH_URL),
    normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL),
    normalizeOrigin(process.env.VERCEL_URL),
    normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
    "https://*.vercel.app",
  ];
  return [...new Set(origins.filter((origin): origin is string => Boolean(origin)))];
}

function createAuth() {
  return betterAuth({
  database: drizzleAdapter(getDb(), {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  baseURL: authBaseURL(),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies email ownership — safe to merge with the
      // credential account that shares the same address.
      trustedProviders: ["google"],
    },
  },
  // Dev runs on 4455 (dev) and 4456 (prod build). Production also trusts
  // APP_URL, Better Auth, and Vercel deployment origins.
  trustedOrigins: trustedOrigins(),
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
  },
  databaseHooks: {
    user: {
      create: {
        // Multi-tenancy bootstrap: every new user gets an organization,
        // a Free trial subscription and the initial AI credit grant.
        after: async (user) => {
          await provisionOrganizationForUser(user.id, user.name, user.email);
        },
      },
    },
  },
  });
}

// Lazy singleton: the database client must not be created at build time.
let _auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  _auth ??= createAuth();
  return _auth;
}

export type Session = ReturnType<typeof createAuth>["$Infer"]["Session"];
