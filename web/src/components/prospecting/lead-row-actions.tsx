"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Mail, MoreHorizontal } from "lucide-react";
import { openConversationForLead } from "@/server/conversations";

export function LeadRowActions({ leadId }: { leadId: string }) {
  const t = useTranslations("prospecting");
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex items-center gap-1">
      <form
        action={async () => {
          await openConversationForLead(leadId, "email");
        }}
      >
        <button
          type="submit"
          className="flex size-8 items-center justify-center rounded-full text-ink-faint transition hover:bg-brand-50 hover:text-brand-700"
          aria-label={t("contactLead")}
        >
          <Mail className="size-4" />
        </button>
      </form>
      <button
        type="button"
        className="flex size-8 items-center justify-center rounded-full text-ink-faint transition hover:bg-brand-50 hover:text-brand-700"
        aria-label={t("moreActions")}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-10 min-w-36 rounded-xl border border-brand-100 bg-white p-1 shadow-[0_12px_28px_-18px_rgb(76_29_149_/_0.45)]">
          <Link
            href={`/app/leads/${leadId}`}
            className="block rounded-lg px-3 py-2 text-xs font-semibold text-ink hover:bg-brand-50"
            onClick={() => setOpen(false)}
          >
            {t("openLead")}
          </Link>
        </div>
      )}
    </div>
  );
}
