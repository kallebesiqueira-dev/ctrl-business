"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function NextActions({
  items,
}: {
  items: Array<{ id: string; title: string; dueLabel: string; tone: "today" | "tomorrow" | "later"; href: string }>;
}) {
  const t = useTranslations("leads");
  const [done, setDone] = useState<Record<string, boolean>>({});

  if (items.length === 0) {
    return <p className="text-sm text-ink-soft">{t("noActions")}</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={Boolean(done[item.id])}
            onChange={() => setDone((current) => ({ ...current, [item.id]: !current[item.id] }))}
            className="size-4 rounded border-brand-200 text-brand-600"
            aria-label={item.title}
          />
          <Link
            href={item.href}
            className={cn(
              "min-w-0 flex-1 truncate text-sm text-ink",
              done[item.id] && "text-ink-faint line-through"
            )}
          >
            {item.title}
          </Link>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              item.tone === "today" && "bg-rose-50 text-rose-600",
              item.tone === "tomorrow" && "bg-violet-50 text-violet-700",
              item.tone === "later" && "bg-brand-50 text-brand-700"
            )}
          >
            {item.dueLabel}
          </span>
        </li>
      ))}
    </ul>
  );
}
