import { describe, expect, it } from "vitest";
import { leadIdFromContext, percentDelta } from "@/lib/automation-kpis";

describe("automation KPIs", () => {
  it("reads a real lead id from execution context", () => {
    expect(leadIdFromContext({ leadId: "lead-1", event: "lead_created" })).toBe("lead-1");
    expect(leadIdFromContext({})).toBeNull();
    expect(leadIdFromContext(null)).toBeNull();
  });

  it("does not invent a delta when both windows are empty", () => {
    expect(percentDelta(0, 0)).toBe(0);
    expect(percentDelta(4, 2)).toBe(100);
  });
});
