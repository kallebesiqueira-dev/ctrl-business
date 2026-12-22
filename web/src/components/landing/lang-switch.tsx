"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { setLocale } from "@/i18n/actions";
import { locales, type Locale } from "@/i18n/config";

const labels: Record<Locale, string> = { it: "IT", en: "EN" };

export function LandingLangSwitch() {
  const locale = useLocale() as Locale;
  const [isPending, startTransition] = useTransition();

  return (
    <div className="lp-lang" role="group" aria-label="Language">
      {locales.map((item) => (
        <button
          key={item}
          type="button"
          disabled={isPending}
          className={item === locale ? "is-on" : undefined}
          onClick={() => startTransition(() => setLocale(item))}
        >
          {labels[item]}
        </button>
      ))}
    </div>
  );
}
