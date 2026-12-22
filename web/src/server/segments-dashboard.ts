import { and, count, eq, inArray, isNotNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { audienceShare } from "@/lib/segment-criteria";
import { requireOrg } from "./context";
import { segmentFilterSchema, type SegmentFilter } from "./segment-filter";
import { listSegmentsWithCounts } from "./segments";

function matchesFilter(
  lead: {
    status: string;
    city: string | null;
    industry: string | null;
    website: string | null;
    email: string | null;
    score: number | null;
  },
  filter: SegmentFilter
) {
  if (filter.status && lead.status !== filter.status) return false;
  if (filter.city && !(lead.city ?? "").toLowerCase().includes(filter.city.toLowerCase())) {
    return false;
  }
  if (
    filter.industry &&
    !(lead.industry ?? "").toLowerCase().includes(filter.industry.toLowerCase())
  ) {
    return false;
  }
  if (filter.hasWebsite === true && !lead.website) return false;
  if (filter.hasWebsite === false && lead.website) return false;
  if (filter.hasEmail === true && !lead.email) return false;
  if (filter.minScore !== undefined && (lead.score ?? -1) < filter.minScore) return false;
  return true;
}

function rate(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export async function getSegmentsDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;

  const [segments, leads, [sentCampaigns], [recipients], [opened], [customers], [leadTotal]] =
    await Promise.all([
      listSegmentsWithCounts(),
      db
        .select({
          id: schema.leads.id,
          status: schema.leads.status,
          city: schema.leads.city,
          industry: schema.leads.industry,
          website: schema.leads.website,
          email: schema.leads.email,
          score: schema.leads.score,
        })
        .from(schema.leads)
        .where(eq(schema.leads.organizationId, orgId)),
      db
        .select({ v: count() })
        .from(schema.campaigns)
        .where(and(eq(schema.campaigns.organizationId, orgId), eq(schema.campaigns.status, "sent"))),
      db
        .select({ v: count() })
        .from(schema.campaignRecipients)
        .where(
          and(
            eq(schema.campaignRecipients.organizationId, orgId),
            inArray(schema.campaignRecipients.status, ["sent", "delivered", "read"])
          )
        ),
      db
        .select({ v: count() })
        .from(schema.campaignRecipients)
        .where(
          and(
            eq(schema.campaignRecipients.organizationId, orgId),
            isNotNull(schema.campaignRecipients.openedAt)
          )
        ),
      db
        .select({ v: count() })
        .from(schema.leads)
        .where(and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "customer"))),
      db.select({ v: count() }).from(schema.leads).where(eq(schema.leads.organizationId, orgId)),
    ]);

  const segmentedIds = new Set<string>();
  for (const segment of segments) {
    const parsed = segmentFilterSchema.safeParse(segment.filter ?? {});
    const filter = parsed.success ? parsed.data : {};
    for (const lead of leads) {
      if (matchesFilter(lead, filter)) segmentedIds.add(lead.id);
    }
  }

  const totalContacts = leadTotal?.v ?? leads.length;

  return {
    totalContacts,
    segments: segments.map((segment) => {
      const parsed = segmentFilterSchema.safeParse(segment.filter ?? {});
      return {
        id: segment.id,
        name: segment.name,
        description: segment.description,
        filter: parsed.success ? parsed.data : {},
        leadCount: segment.leadCount,
        audienceShare: audienceShare(segment.leadCount, totalContacts),
      };
    }),
    kpis: {
      total: segments.length,
      segmentedContacts: segmentedIds.size,
      sentCampaigns: sentCampaigns?.v ?? 0,
      openRate: rate(opened?.v ?? 0, recipients?.v ?? 0),
      conversionRate: rate(customers?.v ?? 0, totalContacts),
    },
  };
}
