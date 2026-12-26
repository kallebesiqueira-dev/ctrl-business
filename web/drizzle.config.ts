import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// Next.js convention: secrets live in .env.local (with .env as fallback).
config({ path: ".env.local" });
config();

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Migrations prefer the direct (unpooled) connection — Neon best
    // practice: DDL through PgBouncer can misbehave.
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  },
});
