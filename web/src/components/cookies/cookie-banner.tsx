"use client";

import { useEffect } from "react";
import Link from "next/link";
import { cookieCopy } from "./cookie-copy";
import { useCookieConsent } from "./cookie-consent-provider";

export function CookieBanner() {
  const { bannerVisible, preferencesOpen, acceptAll, rejectOptional, openPreferences } =
    useCookieConsent();
  const visible = bannerVisible && !preferencesOpen;

  useEffect(() => {
    document.body.classList.toggle("cookie-banner-open", visible);
    return () => document.body.classList.remove("cookie-banner-open");
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="cookie-banner"
      role="region"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-body"
    >
      <div className="cookie-banner-card">
        <div className="cookie-banner-copy">
          <p id="cookie-banner-title" className="cookie-banner-title">
            {cookieCopy.bannerTitle}
          </p>
          <p id="cookie-banner-body" className="cookie-banner-body">
            {cookieCopy.bannerBody}{" "}
            <Link href="/cookies" className="cookie-banner-link">
              {cookieCopy.policyLink}
            </Link>
          </p>
        </div>
        <div className="cookie-banner-actions">
          <button type="button" className="cookie-btn cookie-btn-primary ui-lift" onClick={acceptAll}>
            {cookieCopy.acceptAll}
          </button>
          <button type="button" className="cookie-btn cookie-btn-primary ui-lift" onClick={rejectOptional}>
            {cookieCopy.rejectOptional}
          </button>
          <button type="button" className="cookie-btn cookie-btn-outline ui-lift" onClick={openPreferences}>
            {cookieCopy.customize}
          </button>
        </div>
      </div>
    </div>
  );
}
