"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  SERVER_CONSENT_SNAPSHOT,
  createCookieConsent,
  getConsentSnapshot,
  persistCookieConsent,
  subscribeConsent,
  type CookieConsentCategory,
  type CookieConsentSnapshot,
  type CookieConsentState,
} from "@/lib/cookie-consent";

type CookieConsentContextValue = {
  ready: boolean;
  consent: CookieConsentState | null;
  bannerVisible: boolean;
  preferencesOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (input: { preferences: boolean; analytics: boolean }) => void;
  hasConsent: (category: CookieConsentCategory) => boolean;
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

function getServerSnapshot(): CookieConsentSnapshot {
  return SERVER_CONSENT_SNAPSHOT;
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getServerSnapshot);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const persist = useCallback((preferences: boolean, analytics: boolean) => {
    persistCookieConsent(createCookieConsent({ preferences, analytics }));
    setPreferencesOpen(false);
  }, []);

  const value = useMemo<CookieConsentContextValue>(() => {
    const consent = snapshot.consent;
    return {
      ready: snapshot.ready,
      consent,
      bannerVisible: snapshot.ready && consent === null,
      preferencesOpen,
      openPreferences: () => setPreferencesOpen(true),
      closePreferences: () => setPreferencesOpen(false),
      acceptAll: () => persist(true, true),
      rejectOptional: () => persist(false, false),
      savePreferences: (input) => persist(input.preferences, input.analytics),
      hasConsent: (category) => {
        if (category === "necessary") return true;
        if (!consent) return false;
        switch (category) {
          case "preferences":
            return consent.preferences;
          case "analytics":
            return consent.analytics;
          default: {
            const exhaustive: never = category;
            return exhaustive;
          }
        }
      },
    };
  }, [persist, preferencesOpen, snapshot.consent, snapshot.ready]);

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return context;
}
