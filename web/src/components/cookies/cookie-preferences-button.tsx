"use client";

import { cookieCopy } from "./cookie-copy";
import { useCookieConsent } from "./cookie-consent-provider";

export function CookiePreferencesButton({
  className,
  label = cookieCopy.openPreferences,
}: {
  className?: string;
  label?: string;
}) {
  const { openPreferences } = useCookieConsent();
  return (
    <button type="button" className={className} onClick={openPreferences}>
      {label}
    </button>
  );
}
