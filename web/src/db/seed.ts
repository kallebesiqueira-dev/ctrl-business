import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";
import { PLAN_DEFINITIONS } from "../config/plans";

/*
  Idempotent seed: plans + AI agent registry (spec §10, privacy spec §6).
  Run with: npm run db:seed
*/

const AI_AGENTS = [
  { code: "research", name: "Research Agent", purpose: "Cerca aziende e raccoglie informazioni pubbliche.", creditCost: 2 },
  { code: "qualification", name: "Qualification Agent", purpose: "Analizza i dati e valuta la qualità del potenziale cliente.", creditCost: 1 },
  { code: "website_analysis", name: "Website Analysis Agent", purpose: "Analizza il sito aziendale e identifica opportunità commerciali.", creditCost: 2 },
  { code: "communication", name: "Communication Agent", purpose: "Prepara messaggi personalizzati.", creditCost: 1 },
  { code: "follow_up", name: "Follow-up Agent", purpose: "Suggerisce quando e come ricontattare un potenziale cliente.", creditCost: 1 },
  { code: "sales_assistant", name: "Sales Assistant", purpose: "Aiuta l'utente a gestire le conversazioni e le opportunità.", creditCost: 1 },
  { code: "marketing", name: "Marketing Agent", purpose: "Crea campagne e-mail e contenuti commerciali.", creditCost: 2 },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const db = drizzle(neon(url), { schema });

  for (const plan of PLAN_DEFINITIONS) {
    await db
      .insert(schema.plans)
      .values({
        code: plan.code,
        name: plan.name,
        priceMonthlyCents: plan.priceMonthlyCents,
        trialDays: plan.trialDays,
        monthlyAiCredits: plan.monthlyAiCredits,
        limits: plan.limits,
      })
      .onConflictDoUpdate({
        target: schema.plans.code,
        set: {
          name: plan.name,
          priceMonthlyCents: plan.priceMonthlyCents,
          trialDays: plan.trialDays,
          monthlyAiCredits: plan.monthlyAiCredits,
          limits: plan.limits,
          updatedAt: new Date(),
        },
      });
    console.log(`Plan upserted: ${plan.code}`);
  }

  for (const agent of AI_AGENTS) {
    await db
      .insert(schema.aiAgents)
      .values({
        ...agent,
        model: "claude-haiku-4-5-20251001",
        provider: "anthropic",
      })
      .onConflictDoUpdate({
        target: schema.aiAgents.code,
        set: { name: agent.name, purpose: agent.purpose, creditCost: agent.creditCost, updatedAt: new Date() },
      });
    console.log(`Agent upserted: ${agent.code}`);
  }

  console.log("Seed completed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
