import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { neon } from "@neondatabase/serverless";
import { Pool } from "pg";
import * as schema from "./schema";

export function isNeonUrl(url: string): boolean {
  return url.includes("neon.tech");
}

function createDb(): NodePgDatabase<typeof schema> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and configure your connection string."
    );
  }
  // Neon uses its HTTP driver (serverless-friendly); any other Postgres
  // (local Docker, self-hosted) goes through node-postgres.
  if (isNeonUrl(url)) {
    return drizzleNeon(neon(url), { schema }) as unknown as NodePgDatabase<typeof schema>;
  }
  return drizzlePg(new Pool({ connectionString: url, max: 10 }), { schema });
}

// Lazy singleton so the app can build without a database configured.
let _db: ReturnType<typeof createDb> | undefined;

export function getDb() {
  _db ??= createDb();
  return _db;
}

export { schema };
