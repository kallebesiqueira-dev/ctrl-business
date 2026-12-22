"use server";

import { and, count, desc, eq, gte, ilike, isNotNull, isNull, type SQL } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getLocale } from "next-intl/server";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { segmentFilterSchema, type SegmentFilter } from "./segment-filter";

/*
  Dynamic segments (spec §16): a stored filter evaluated at read time,
  reusable by campaigns and automations. The filter vocabulary is small
  and typed — not a generic query builder.
*/

function filterConditions(organizationId: string, filter: SegmentFilter): SQL[] {
  const conds: SQL[] = [eq(schema.leads.organizationId, organizationId)];
  if (filter.status) conds.push(eq(schema.leads.status, filter.status));
  if (filter.city) conds.push(ilike(schema.leads.city, `%${filter.city}%`));
  if (filter.industry) conds.push(ilike(schema.leads.industry, `%${filter.industry}%`));
  if (filter.hasWebsite === true) conds.push(isNotNull(schema.leads.website));
  if (filter.hasWebsite === false) conds.push(isNull(schema.leads.website));
  if (filter.hasEmail === true) conds.push(isNotNull(schema.leads.email));
  if (filter.minScore !== undefined) conds.push(gte(schema.leads.score, filter.minScore));
  return conds;
}

export async function countLeadsForFilter(filter: SegmentFilter): Promise<number> {
  const ctx = await requireOrg();
  const parsed = segmentFilterSchema.parse(filter);
  const db = getDb();
  const [row] = await db
    .select({ v: count() })
    .from(schema.leads)
    .where(and(...filterConditions(ctx.organizationId, parsed)));
  return row.v;
}

/* Used by campaigns: resolves the segment to concrete leads (id + email). */
export async function resolveSegmentLeads(segmentId: string) {
  const ctx = await requireOrg();
  const db = getDb();

  const [segment] = await db
    .select()
    .from(schema.segments)
    .where(
      and(
        eq(schema.segments.id, segmentId),
        eq(schema.segments.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!segment) throw new Error("NOT_FOUND");

  const filter = segmentFilterSchema.parse(segment.filter ?? {});
  return db
    .select({
      id: schema.leads.id,
      companyName: schema.leads.companyName,
      email: schema.leads.email,
      suppressed: schema.leads.suppressed,
    })
    .from(schema.leads)
    .where(and(...filterConditions(ctx.organizationId, filter)))
    .limit(5000);
}

const createSegmentSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  filter: segmentFilterSchema,
});

export async function createSegment(input: z.input<typeof createSegmentSchema>) {
  const ctx = await requireOrg();
  const data = createSegmentSchema.parse(input);
  const db = getDb();

  await db.insert(schema.segments).values({
    organizationId: ctx.organizationId,
    name: data.name,
    description: data.description || null,
    filter: data.filter,
  });
  revalidatePath("/app/segments");
}

export async function updateSegment(
  segmentId: string,
  input: z.input<typeof createSegmentSchema>
) {
  const ctx = await requireOrg();
  const id = z.string().uuid().parse(segmentId);
  const data = createSegmentSchema.parse(input);
  const db = getDb();

  await db
    .update(schema.segments)
    .set({
      name: data.name,
      description: data.description || null,
      filter: data.filter,
      updatedAt: new Date(),
    })
    .where(
      and(eq(schema.segments.id, id), eq(schema.segments.organizationId, ctx.organizationId))
    );
  revalidatePath("/app/segments");
}

export async function duplicateSegment(segmentId: string) {
  const ctx = await requireOrg();
  const id = z.string().uuid().parse(segmentId);
  const db = getDb();
  const [segment] = await db
    .select()
    .from(schema.segments)
    .where(
      and(eq(schema.segments.id, id), eq(schema.segments.organizationId, ctx.organizationId))
    )
    .limit(1);
  if (!segment) throw new Error("NOT_FOUND");

  const locale = await getLocale();
  await db.insert(schema.segments).values({
    organizationId: ctx.organizationId,
    name: `${segment.name}${locale === "en" ? " (copy)" : " (copia)"}`,
    description: segment.description,
    filter: segment.filter,
  });
  revalidatePath("/app/segments");
}

export async function deleteSegment(segmentId: string) {
  const ctx = await requireOrg();
  const db = getDb();
  await db
    .delete(schema.segments)
    .where(
      and(
        eq(schema.segments.id, segmentId),
        eq(schema.segments.organizationId, ctx.organizationId)
      )
    );
  revalidatePath("/app/segments");
}

export async function listSegmentsWithCounts() {
  const ctx = await requireOrg();
  const db = getDb();
  const segments = await db
    .select()
    .from(schema.segments)
    .where(eq(schema.segments.organizationId, ctx.organizationId))
    .orderBy(desc(schema.segments.createdAt))
    .limit(100);

  return Promise.all(
    segments.map(async (s) => {
      const filter = segmentFilterSchema.safeParse(s.filter ?? {});
      const [row] = await getDb()
        .select({ v: count() })
        .from(schema.leads)
        .where(
          and(
            ...filterConditions(
              ctx.organizationId,
              filter.success ? filter.data : {}
            )
          )
        );
      return { ...s, leadCount: row.v };
    })
  );
}
