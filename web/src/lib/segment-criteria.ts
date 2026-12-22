import type { SegmentFilter } from "@/server/segment-filter";

export type SegmentCriterionKey = keyof SegmentFilter;

export function criteriaEntries(filter: SegmentFilter) {
  const entries: Array<{ key: SegmentCriterionKey; value: string }> = [];
  if (filter.city) entries.push({ key: "city", value: filter.city });
  if (filter.industry) entries.push({ key: "industry", value: filter.industry });
  if (filter.status) entries.push({ key: "status", value: filter.status });
  if (filter.hasWebsite === true) entries.push({ key: "hasWebsite", value: "yes" });
  if (filter.hasWebsite === false) entries.push({ key: "hasWebsite", value: "no" });
  if (filter.hasEmail) entries.push({ key: "hasEmail", value: "yes" });
  if (filter.minScore !== undefined) entries.push({ key: "minScore", value: String(filter.minScore) });
  return entries;
}

export function removeCriterion(filter: SegmentFilter, key: SegmentCriterionKey): SegmentFilter {
  const next = { ...filter };
  delete next[key];
  return next;
}

export function audienceShare(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}
