"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown } from "lucide-react";
import { setLocale } from "@/i18n/actions";
import { locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const localeMeta: Record<
  Locale,
  { code: string; nativeNameKey: "italian" | "english" }
> = {
  it: { code: "IT", nativeNameKey: "italian" },
  en: { code: "EN", nativeNameKey: "english" },
};

function FlagIcon({ locale, className }: { locale: Locale; className?: string }) {
  const clipId = `flag-${locale}-${useId().replace(/:/g, "")}`;

  switch (locale) {
    case "it":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <clipPath id={clipId}>
            <circle cx="12" cy="12" r="12" />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect width="8" height="24" fill="#009246" />
            <rect x="8" width="8" height="24" fill="#fff" />
            <rect x="16" width="8" height="24" fill="#ce2b37" />
          </g>
        </svg>
      );
    case "en":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <clipPath id={clipId}>
            <circle cx="12" cy="12" r="12" />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0 0 L24 24 M24 0 L0 24" stroke="#fff" strokeWidth="4.2" />
            <path d="M0 0 L24 24 M24 0 L0 24" stroke="#c8102e" strokeWidth="2.2" />
            <path d="M12 0 V24 M0 12 H24" stroke="#fff" strokeWidth="7" />
            <path d="M12 0 V24 M0 12 H24" stroke="#c8102e" strokeWidth="4.2" />
          </g>
        </svg>
      );
    default: {
      const exhaustive: never = locale;
      return exhaustive;
    }
  }
}

export function AuthLanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    startTransition(() => setLocale(next));
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        disabled={isPending}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={tc("language")}
        onClick={() => setOpen((value) => !value)}
        className="ui-lift inline-flex h-10 items-center gap-2 rounded-full border border-[#ece7f6] bg-white px-3 text-sm font-semibold text-ink hover:border-[#cfc6e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <FlagIcon locale={locale} className="size-[18px] overflow-hidden rounded-full" />
        <span>{localeMeta[locale].code}</span>
        <ChevronDown
          className={cn("size-3.5 text-ink-faint transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <ul
          id={menuId}
          role="listbox"
          aria-label={tc("language")}
          className="elev-modal absolute right-0 z-30 mt-2 min-w-[168px] overflow-hidden rounded-2xl bg-white py-1.5"
        >
          {locales.map((item) => {
            const selected = item === locale;
            return (
              <li key={item} role="option" aria-selected={selected}>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => choose(item)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors",
                    selected
                      ? "bg-brand-50 font-semibold text-ink"
                      : "text-ink-soft hover:bg-surface hover:text-ink"
                  )}
                >
                  <FlagIcon locale={item} className="size-[18px] overflow-hidden rounded-full" />
                  <span className="flex-1">{t(localeMeta[item].nativeNameKey)}</span>
                  {selected && <Check className="size-4 text-brand-600" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
