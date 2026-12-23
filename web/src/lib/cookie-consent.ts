export const COOKIE_CONSENT_KEY = "ctrl_cookie_consent";
export const COOKIE_CONSENT_VERSION = 1;
export const COOKIE_CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;
export const COOKIE_CONSENT_EVENT = "ctrl-cookie-consent-change";

export const PREFERENCE_STORAGE_KEYS = [
  "ctrl-sidebar-collapsed",
  "ctrl-calendar-reminders",
  "ctrl-calendar-meet",
  "ctrl-results-revenue-target",
  "ctrl-results-customers-target",
] as const;

const PREFERENCE_STORAGE_EVENTS = [
  "ctrl-sidebar-collapsed-change",
  "ctrl-calendar-pref-change",
  "ctrl-results-targets-change",
] as const;

export type CookieConsentCategory = "necessary" | "preferences" | "analytics";

export type CookieConsentState = {
  v: number;
  ts: string;
  necessary: true;
  preferences: boolean;
  analytics: boolean;
};

export type CookieConsentSnapshot = {
  ready: boolean;
  consent: CookieConsentState | null;
};

export const SERVER_CONSENT_SNAPSHOT: CookieConsentSnapshot = {
  ready: false,
  consent: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseCookieConsent(raw: string | null | undefined): CookieConsentState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    if (parsed.v !== COOKIE_CONSENT_VERSION) return null;
    if (typeof parsed.ts !== "string" || Number.isNaN(Date.parse(parsed.ts))) return null;
    if (parsed.necessary !== true) return null;
    if (typeof parsed.preferences !== "boolean") return null;
    if (typeof parsed.analytics !== "boolean") return null;
    return {
      v: COOKIE_CONSENT_VERSION,
      ts: parsed.ts,
      necessary: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
    };
  } catch {
    return null;
  }
}

export function serializeCookieConsent(consent: CookieConsentState): string {
  return JSON.stringify({
    v: consent.v,
    ts: consent.ts,
    necessary: true,
    preferences: consent.preferences,
    analytics: consent.analytics,
  });
}

export function createCookieConsent(input: {
  preferences: boolean;
  analytics: boolean;
  ts?: string;
}): CookieConsentState {
  return {
    v: COOKIE_CONSENT_VERSION,
    ts: input.ts ?? new Date().toISOString(),
    necessary: true,
    preferences: input.preferences,
    analytics: input.analytics,
  };
}

function readCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split("; ");
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq) === name) {
      try {
        return decodeURIComponent(part.slice(eq + 1));
      } catch {
        return part.slice(eq + 1);
      }
    }
  }
  return null;
}

function writeConsentCookie(value: string) {
  const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_CONSENT_KEY}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

function readLocalConsent(): string | null {
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY);
  } catch {
    return null;
  }
}

function writeLocalConsent(value: string) {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
  } catch {
    /* private mode / blocked storage */
  }
}

export function isCookieConsentExpired(consent: CookieConsentState, now = Date.now()): boolean {
  return now - Date.parse(consent.ts) > COOKIE_CONSENT_MAX_AGE_SECONDS * 1000;
}

export function readStoredConsent(): CookieConsentState | null {
  if (typeof window === "undefined") return null;
  const consent =
    parseCookieConsent(readCookieValue(COOKIE_CONSENT_KEY)) ?? parseCookieConsent(readLocalConsent());
  if (!consent || isCookieConsentExpired(consent)) return null;
  return consent;
}

let cachedSnapshot: CookieConsentSnapshot = SERVER_CONSENT_SNAPSHOT;
let cachedConsentKey = "";

export function getConsentSnapshot(): CookieConsentSnapshot {
  const consent = readStoredConsent();
  const key = consent ? serializeCookieConsent(consent) : "";
  if (cachedSnapshot.ready && cachedConsentKey === key) return cachedSnapshot;
  cachedConsentKey = key;
  cachedSnapshot = { ready: true, consent };
  return cachedSnapshot;
}

export function subscribeConsent(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  };
}

export function hasCookieConsent(category: CookieConsentCategory): boolean {
  if (category === "necessary") return true;
  const consent = readStoredConsent();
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
}

export function canPersistPreferences(): boolean {
  return hasCookieConsent("preferences");
}

export function clearPreferenceStorage() {
  if (typeof window === "undefined") return;
  for (const key of PREFERENCE_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* private mode / blocked storage */
    }
  }
  for (const eventName of PREFERENCE_STORAGE_EVENTS) {
    window.dispatchEvent(new Event(eventName));
  }
}

export function persistCookieConsent(consent: CookieConsentState) {
  const value = serializeCookieConsent(consent);
  writeConsentCookie(value);
  writeLocalConsent(value);
  if (!consent.preferences) clearPreferenceStorage();
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}
