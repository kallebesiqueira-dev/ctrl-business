import { describe, expect, it } from "vitest";
import {
  COOKIE_CONSENT_MAX_AGE_SECONDS,
  COOKIE_CONSENT_VERSION,
  createCookieConsent,
  isCookieConsentExpired,
  parseCookieConsent,
  serializeCookieConsent,
} from "@/lib/cookie-consent";

describe("cookie consent persistence", () => {
  it("round-trips a versioned consent payload", () => {
    const consent = createCookieConsent({
      preferences: true,
      analytics: false,
      ts: "2026-12-23T12:00:00.000Z",
    });
    expect(parseCookieConsent(serializeCookieConsent(consent))).toEqual(consent);
  });

  it("rejects outdated, incomplete or tampered payloads", () => {
    expect(parseCookieConsent(null)).toBeNull();
    expect(parseCookieConsent("{")).toBeNull();
    expect(
      parseCookieConsent(
        JSON.stringify({
          v: COOKIE_CONSENT_VERSION + 1,
          ts: "2026-12-23T12:00:00.000Z",
          necessary: true,
          preferences: true,
          analytics: true,
        })
      )
    ).toBeNull();
    expect(
      parseCookieConsent(
        JSON.stringify({
          v: COOKIE_CONSENT_VERSION,
          ts: "2026-12-23T12:00:00.000Z",
          necessary: false,
          preferences: false,
          analytics: false,
        })
      )
    ).toBeNull();
  });

  it("treats consent older than 180 days as expired", () => {
    const consent = createCookieConsent({
      preferences: false,
      analytics: false,
      ts: "2026-01-01T00:00:00.000Z",
    });
    const justBefore = Date.parse(consent.ts) + COOKIE_CONSENT_MAX_AGE_SECONDS * 1000;
    const justAfter = justBefore + 1;
    expect(isCookieConsentExpired(consent, justBefore)).toBe(false);
    expect(isCookieConsentExpired(consent, justAfter)).toBe(true);
  });
});
