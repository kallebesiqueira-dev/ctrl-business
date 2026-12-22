import { describe, expect, it } from "vitest";
import { audienceShare, criteriaEntries, removeCriterion } from "@/lib/segment-criteria";

describe("segment criteria", () => {
  it("lists only real stored filters", () => {
    expect(criteriaEntries({ city: "Lugano", minScore: 50 })).toEqual([
      { key: "city", value: "Lugano" },
      { key: "minScore", value: "50" },
    ]);
  });

  it("removes one criterion without inventing others", () => {
    expect(removeCriterion({ city: "Lugano", industry: "Hotel" }, "city")).toEqual({
      industry: "Hotel",
    });
  });

  it("computes audience share from real totals", () => {
    expect(audienceShare(10, 40)).toBe(25);
    expect(audienceShare(0, 0)).toBe(0);
  });
});
