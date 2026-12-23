"use client";

import type { ReactNode } from "react";
import { CookieBanner } from "./cookie-banner";
import { CookieConsentProvider } from "./cookie-consent-provider";
import { CookiePreferencesModal } from "./cookie-preferences-modal";

export function CookieConsentRoot({ children }: { children: ReactNode }) {
  return (
    <CookieConsentProvider>
      {children}
      <CookieBanner />
      <CookiePreferencesModal />
    </CookieConsentProvider>
  );
}
