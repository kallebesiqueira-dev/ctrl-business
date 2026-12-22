import { eq, gte, ilike, isNotNull, isNull, type SQL } from "drizzle-orm";
import { schema } from "@/db";
import type { SegmentFilter } from "./segment-filter";

export function filterConditions(organizationId: string, filter: SegmentFilter): SQL[] {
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
