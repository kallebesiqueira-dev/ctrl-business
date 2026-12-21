"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { setLocale } from "@/i18n/actions";
import { locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const labels: Record<Locale, string> = { it: "IT", en: "EN" };

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-brand-100 bg-card p-0.5",
        className
      )}
      role="group"
      aria-label="Language"
    >
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          disabled={isPending}
          onClick={() => startTransition(() => setLocale(l))}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
            l === locale
              ? "bg-ink text-card"
              : "text-ink-soft hover:text-ink"
          )}
        >
          {labels[l]}
        </button>
      ))}
    </div>
  );
}
