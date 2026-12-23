"use client";

import { CookiePreferencesButton } from "@/components/cookies/cookie-preferences-button";

export function FooterCookieLinks({
  policyLabel,
  preferencesLabel,
}: {
  policyLabel: string;
  preferencesLabel: string;
}) {
  return (
    <>
      <a href="/cookies">{policyLabel}</a>
      <CookiePreferencesButton className="lp-footer-cookie-btn" label={preferencesLabel} />
    </>
  );
}
