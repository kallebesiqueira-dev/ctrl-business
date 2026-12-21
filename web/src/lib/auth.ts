import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, schema } from "@/db";
import { provisionOrganizationForUser } from "@/server/onboarding";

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
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  // Dev runs on 4455 (dev) and 4456 (prod build) — both must be trusted.
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:4455",
    "http://localhost:4456",
  ],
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
