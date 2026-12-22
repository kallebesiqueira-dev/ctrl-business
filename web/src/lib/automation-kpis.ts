export function percentDelta(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export function leadIdFromContext(context: unknown): string | null {
  if (!context || typeof context !== "object") return null;
  const leadId = (context as { leadId?: unknown }).leadId;
  return typeof leadId === "string" && leadId.length > 0 ? leadId : null;
}
