"use server";

import { headers } from "next/headers";
import { and, asc, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { getAuth } from "@/lib/auth";
import { requireOrg, UnauthorizedError } from "./context";
import { getAiProvider } from "./ai/provider";

/* ---------- Tickets (spec §18: richieste di assistenza) ---------- */

const ticketSchema = z.object({
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(10).max(5000),
});

export async function createSupportTicket(input: z.input<typeof ticketSchema>) {
  const ctx = await requireOrg();
  const data = ticketSchema.parse(input);
  const db = getDb();

  await db.insert(schema.supportTickets).values({
    organizationId: ctx.organizationId,
    userId: ctx.userId,
    subject: data.subject,
    body: data.body,
    status: "open",
  });
}

export type AssistantIntent =
  | "prospecting"
  | "pipeline"
  | "campaign"
  | "connect"
  | "support"
  | "messages"
  | "credits"
  | "fallback";

function detectIntent(question: string): AssistantIntent {
  const q = question.toLowerCase();
  if (/(support|assistenz|aiuto|help|ticket|parla con)/.test(q)) return "support";
  if (/(pipeline|lead e clienti|leads & customers|kanban|trattativ)/.test(q)) return "pipeline";
  if (/(campagn|email marketing|e-mail marketing|newsletter)/.test(q)) return "campaign";
  if (/(whatsapp|calendar|collega|connect|integraz)/.test(q)) return "connect";
  if (/(messagg|inbox|conversaz)/.test(q)) return "messages";
  if (/(credit|piano|plan|abbonament)/.test(q)) return "credits";
  if (/(lead|prospezion|prospect|cerca|find|settore|industry)/.test(q)) return "prospecting";
  return "fallback";
}

export async function askAssistant(question: string): Promise<{
  intent: AssistantIntent;
  text: string | null;
}> {
  await requireOrg();
  const text = z.string().trim().min(1).max(2000).parse(question);
  const intent = detectIntent(text);
  const provider = getAiProvider();
  if (!provider) return { intent, text: null };

  try {
    const reply = await provider.complete({
      system:
        "Sei l'Assistente CTRL IA di CTRL Business. Rispondi in modo breve, cordiale e concreto, nella lingua della domanda. Spiega solo funzioni reali: Prospezione IA, Lead e Clienti, Messaggi WhatsApp/E-mail, E-mail Marketing, Google Calendar, crediti e supporto. Non inventare dati dell'account. Massimo 80 parole.",
      prompt: text,
      maxTokens: 220,
    });
    return { intent, text: reply.trim() || null };
  } catch {
    return { intent, text: null };
  }
}

export async function listMyTickets() {
  const ctx = await requireOrg();
  const db = getDb();
  return db
    .select({
      id: schema.supportTickets.id,
      subject: schema.supportTickets.subject,
      status: schema.supportTickets.status,
      createdAt: schema.supportTickets.createdAt,
    })
    .from(schema.supportTickets)
    .where(eq(schema.supportTickets.organizationId, ctx.organizationId))
    .orderBy(desc(schema.supportTickets.createdAt))
    .limit(20);
}

/* ---------- Centro Assistenza (spec §18) ---------- */

export async function listPublishedTutorials(locale: string) {
  const db = getDb();
  return db
    .select()
    .from(schema.tutorials)
    .where(
      and(eq(schema.tutorials.isPublished, true), eq(schema.tutorials.locale, locale))
    )
    .orderBy(asc(schema.tutorials.category), asc(schema.tutorials.sortOrder))
    .limit(200);
}

/*
  Platform-admin gate for tutorial management: content is global
  (not tenant data), so it is restricted to ADMIN_EMAILS.
*/
export async function isPlatformAdmin(): Promise<boolean> {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(session.user.email.toLowerCase());
}

async function requireAdmin() {
  if (!(await isPlatformAdmin())) throw new UnauthorizedError();
}

const tutorialSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).optional(),
  category: z.string().trim().min(1).max(100),
  videoUrl: z
    .string()
    .trim()
    .url()
    .refine(
      (u) => /^https:\/\/(www\.)?(youtube\.com|youtu\.be|player\.vimeo\.com|vimeo\.com)\//.test(u),
      "Only YouTube or Vimeo URLs"
    )
    .optional()
    .or(z.literal("")),
  content: z.string().trim().max(20000).optional(),
  locale: z.enum(["it", "en"]).default("it"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(false),
});

export async function listAllTutorials() {
  await requireAdmin();
  const db = getDb();
  return db
    .select()
    .from(schema.tutorials)
    .orderBy(asc(schema.tutorials.category), asc(schema.tutorials.sortOrder))
    .limit(500);
}

export async function createTutorial(input: z.input<typeof tutorialSchema>) {
  await requireAdmin();
  const data = tutorialSchema.parse(input);
  const db = getDb();
  await db.insert(schema.tutorials).values({
    title: data.title,
    description: data.description || null,
    category: data.category,
    videoUrl: data.videoUrl || null,
    content: data.content || null,
    locale: data.locale,
    sortOrder: data.sortOrder,
    isPublished: data.isPublished,
  });
  revalidatePath("/app/help");
  revalidatePath("/app/help/admin");
}

export async function setTutorialPublished(tutorialId: string, published: boolean) {
  await requireAdmin();
  const db = getDb();
  await db
    .update(schema.tutorials)
    .set({ isPublished: published, updatedAt: new Date() })
    .where(eq(schema.tutorials.id, tutorialId));
  revalidatePath("/app/help");
  revalidatePath("/app/help/admin");
}

export async function deleteTutorial(tutorialId: string) {
  await requireAdmin();
  const db = getDb();
  await db.delete(schema.tutorials).where(eq(schema.tutorials.id, tutorialId));
  revalidatePath("/app/help");
  revalidatePath("/app/help/admin");
}
