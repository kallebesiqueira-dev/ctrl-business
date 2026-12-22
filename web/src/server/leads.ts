"use server";

import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { dispatchAutomationEvent } from "./automations/engine";

const LEAD_STATUSES = [
  "new",
  "to_verify",
  "qualified",
  "contacted",
  "interested",
  "negotiation",
  "customer",
  "not_interested",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type LeadRow = typeof schema.leads.$inferSelect;

const PAGE_SIZE = 25;

const listFiltersSchema = z.object({
  q: z.string().trim().max(200).optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  city: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export type LeadListFilters = z.input<typeof listFiltersSchema>;

export async function listLeads(filters: LeadListFilters) {
  const ctx = await requireOrg();
  const { q, status, city, page } = listFiltersSchema.parse(filters);
  const db = getDb();

  const conditions: SQL[] = [eq(schema.leads.organizationId, ctx.organizationId)];
  if (status) conditions.push(eq(schema.leads.status, status));
  if (city) conditions.push(ilike(schema.leads.city, `%${city}%`));
  if (q) {
    const match = or(
      ilike(schema.leads.companyName, `%${q}%`),
      ilike(schema.leads.email, `%${q}%`),
      ilike(schema.leads.industry, `%${q}%`)
    );
    if (match) conditions.push(match);
  }
  const where = and(...conditions);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(schema.leads)
      .where(where)
      .orderBy(desc(schema.leads.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(schema.leads).where(where),
  ]);

  return { rows, total, page, pageSize: PAGE_SIZE };
}

/* Compact per-status counters for the pipeline header. */
export async function leadStatusCounts() {
  const ctx = await requireOrg();
  const db = getDb();
  const rows = await db
    .select({ status: schema.leads.status, total: count() })
    .from(schema.leads)
    .where(eq(schema.leads.organizationId, ctx.organizationId))
    .groupBy(schema.leads.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.total])) as Partial<
    Record<LeadStatus, number>
  >;
}

const createLeadSchema = z.object({
  companyName: z.string().trim().min(1).max(200),
  industry: z.string().trim().max(120).optional(),
  city: z.string().trim().max(100).optional(),
  address: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(50).optional(),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  website: z.string().trim().max(300).optional(),
  notes: z.string().trim().max(5000).optional(),
});

export async function createLead(input: z.input<typeof createLeadSchema>) {
  const ctx = await requireOrg();
  const data = createLeadSchema.parse(input);
  const db = getDb();

  const [lead] = await db
    .insert(schema.leads)
    .values({
      organizationId: ctx.organizationId,
      companyName: data.companyName,
      industry: data.industry || null,
      city: data.city || null,
      address: data.address || null,
      phone: data.phone || null,
      email: data.email || null,
      website: data.website || null,
      notes: data.notes || null,
    })
    .returning();

  await db.insert(schema.leadActivities).values({
    organizationId: ctx.organizationId,
    leadId: lead.id,
    userId: ctx.userId,
    type: "created",
    payload: { source: "manual" },
  });

  await dispatchAutomationEvent({
    type: "lead_created",
    organizationId: ctx.organizationId,
    leadId: lead.id,
  });

  revalidatePath("/app/leads");
  return lead;
}

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  const ctx = await requireOrg();
  z.enum(LEAD_STATUSES).parse(status);
  const db = getDb();

  const [lead] = await db
    .update(schema.leads)
    .set({ status, updatedAt: new Date() })
    .where(
      and(
        eq(schema.leads.id, leadId),
        eq(schema.leads.organizationId, ctx.organizationId)
      )
    )
    .returning({ id: schema.leads.id });
  if (!lead) throw new Error("NOT_FOUND");

  await db.insert(schema.leadActivities).values({
    organizationId: ctx.organizationId,
    leadId,
    userId: ctx.userId,
    type: "status_change",
    payload: { status },
  });

  await dispatchAutomationEvent({
    type: "lead_status_changed",
    organizationId: ctx.organizationId,
    leadId,
    status,
  });

  revalidatePath("/app/leads");
  revalidatePath(`/app/leads/${leadId}`);
  revalidatePath("/app/messages");
}

export async function updateLeadNotes(leadId: string, notes: string) {
  const ctx = await requireOrg();
  const value = z.string().max(5000).parse(notes);
  const db = getDb();

  const [lead] = await db
    .update(schema.leads)
    .set({ notes: value, updatedAt: new Date() })
    .where(
      and(
        eq(schema.leads.id, leadId),
        eq(schema.leads.organizationId, ctx.organizationId)
      )
    )
    .returning({ id: schema.leads.id });
  if (!lead) throw new Error("NOT_FOUND");

  revalidatePath(`/app/leads/${leadId}`);
  revalidatePath("/app/messages");
}

export async function getLeadWithActivities(leadId: string) {
  const ctx = await requireOrg();
  const db = getDb();

  const [lead] = await db
    .select()
    .from(schema.leads)
    .where(
      and(
        eq(schema.leads.id, leadId),
        eq(schema.leads.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!lead) return null;

  const activities = await db
    .select()
    .from(schema.leadActivities)
    .where(eq(schema.leadActivities.leadId, leadId))
    .orderBy(desc(schema.leadActivities.createdAt))
    .limit(50);

  return { lead, activities };
}

/* GeoJSON for the interactive map — only leads with coordinates. */
export async function leadsGeoJson() {
  const ctx = await requireOrg();
  const db = getDb();
  const rows = await db
    .select({
      id: schema.leads.id,
      companyName: schema.leads.companyName,
      city: schema.leads.city,
      status: schema.leads.status,
      score: schema.leads.score,
      latitude: schema.leads.latitude,
      longitude: schema.leads.longitude,
    })
    .from(schema.leads)
    .where(eq(schema.leads.organizationId, ctx.organizationId))
    .limit(2000);

  return {
    type: "FeatureCollection" as const,
    features: rows
      .filter((r) => r.latitude !== null && r.longitude !== null)
      .map((r) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [Number(r.longitude), Number(r.latitude)],
        },
        properties: {
          id: r.id,
          name: r.companyName,
          city: r.city,
          status: r.status,
          score: r.score,
        },
      })),
  };
}
