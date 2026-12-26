import { describe, it, expect } from "vitest";
import { computeSubscriptionActive, parseEmailList } from "@/server/subscription";

describe("free-access allowlist parsing", () => {
  it("splits, trims, lowercases and drops non-emails", () => {
    expect(parseEmailList(" A@x.IT , b@y.com ,, not-an-email ")).toEqual([
      "a@x.it",
      "b@y.com",
    ]);
  });

  it("empty/undefined input yields an empty list", () => {
    expect(parseEmailList(undefined)).toEqual([]);
    expect(parseEmailList("")).toEqual([]);
  });
});

describe("trial/subscription active rule (spec §6)", () => {
  const now = new Date("2026-12-26T12:00:00Z");

  it("active subscription is always usable", () => {
    expect(computeSubscriptionActive("active", null, now)).toBe(true);
    expect(
      computeSubscriptionActive("active", new Date("2020-01-01"), now)
    ).toBe(true);
  });

  it("trialing is usable until the deadline", () => {
    const future = new Date("2026-12-27T12:00:00Z");
    expect(computeSubscriptionActive("trialing", future, now)).toBe(true);
  });

  it("trialing past the deadline is blocked", () => {
    const past = new Date("2026-12-25T12:00:00Z");
    expect(computeSubscriptionActive("trialing", past, now)).toBe(false);
  });

  it("the exact deadline instant is blocked (strictly greater wins)", () => {
    expect(computeSubscriptionActive("trialing", now, now)).toBe(false);
  });

  it("expired, canceled and past_due are blocked", () => {
    for (const status of ["expired", "canceled", "past_due"]) {
      expect(computeSubscriptionActive(status, null, now)).toBe(false);
    }
  });
});
