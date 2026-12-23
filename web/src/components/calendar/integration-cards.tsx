"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell } from "lucide-react";
import {
  GoogleGBadge,
  GoogleMeetBadge,
} from "@/components/calendar/google-calendar-badge";
import { disconnectCalendar, syncCalendar } from "@/server/calendar/actions";
import { cn } from "@/lib/utils";
import { canPersistPreferences, COOKIE_CONSENT_EVENT } from "@/lib/cookie-consent";

const REMINDERS_KEY = "ctrl-calendar-reminders";
const MEET_KEY = "ctrl-calendar-meet";
const PREF_EVENT = "ctrl-calendar-pref-change";
const memoryPrefs = new Map<string, boolean>();

function subscribePref(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PREF_EVENT, onStoreChange);
  window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PREF_EVENT, onStoreChange);
    window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  };
}

function readPref(key: string) {
  if (!canPersistPreferences()) return memoryPrefs.get(key) ?? true;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) return true;
    return stored === "1";
  } catch {
    return memoryPrefs.get(key) ?? true;
  }
}

function writePref(key: string, value: boolean) {
  memoryPrefs.set(key, value);
  if (canPersistPreferences()) {
    try {
      window.localStorage.setItem(key, value ? "1" : "0");
    } catch {
      /* private mode / blocked storage */
    }
  }
  window.dispatchEvent(new Event(PREF_EVENT));
}

function usePref(key: string) {
  return useSyncExternalStore(
    subscribePref,
    () => readPref(key),
    () => true
  );
}

export function useMeetPreference() {
  return usePref(MEET_KEY);
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-[#7C3AED]" : "bg-brand-100"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform",
          checked ? "left-5" : "left-0.5"
        )}
      />
    </button>
  );
}

export function IntegrationCards({
  connected,
  configured,
}: {
  connected: boolean;
  configured: boolean;
}) {
  const t = useTranslations("calendar");
  const router = useRouter();
  const reminders = usePref(REMINDERS_KEY);
  const meet = usePref(MEET_KEY);

  async function onSync() {
    if (!connected) return;
    await syncCalendar();
    router.refresh();
  }

  return (
    <section className="grid gap-3 md:grid-cols-3">
      <article className="flex min-h-[84px] items-center gap-3 rounded-[22px] bg-white px-4 py-3 elev-card">
        <GoogleGBadge className="size-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">{t("syncTitle")}</p>
          <p className="truncate text-xs text-ink-faint">
            {connected ? t("syncSubtitle") : t("syncSubtitleDisconnected")}
          </p>
        </div>
        {connected ? (
          <div className="flex shrink-0 flex-col items-end gap-1">
            <button
              type="button"
              onClick={onSync}
              className="inline-flex items-center gap-1 rounded-full bg-positive-soft px-2.5 py-1 text-[11px] font-semibold text-positive"
            >
              <span className="size-1.5 rounded-full bg-positive" />
              {t("connectedShort")}
            </button>
            <form
              action={async () => {
                await disconnectCalendar();
              }}
            >
              <button
                type="submit"
                className="text-[11px] font-semibold text-ink-faint hover:text-red-500"
              >
                {t("disconnect")}
              </button>
            </form>
          </div>
        ) : configured ? (
          <a
            href="/api/google-calendar/connect"
            className="inline-flex shrink-0 items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700"
          >
            {t("disconnectedShort")}
          </a>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-faint">
            {t("disconnectedShort")}
          </span>
        )}
      </article>

      <article className="flex min-h-[84px] items-center gap-3 rounded-[22px] bg-white px-4 py-3 elev-card">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Bell className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">{t("remindersTitle")}</p>
          <p className="truncate text-xs text-ink-faint">{t("remindersSubtitle")}</p>
        </div>
        <Toggle
          checked={reminders}
          onChange={(value) => writePref(REMINDERS_KEY, value)}
          label={t("remindersTitle")}
        />
      </article>

      <article className="flex min-h-[84px] items-center gap-3 rounded-[22px] bg-white px-4 py-3 elev-card">
        <GoogleMeetBadge className="size-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">{t("meetTitle")}</p>
          <p className="truncate text-xs text-ink-faint">{t("meetSubtitle")}</p>
        </div>
        <Toggle
          checked={meet}
          onChange={(value) => writePref(MEET_KEY, value)}
          label={t("meetTitle")}
        />
      </article>
    </section>
  );
}
