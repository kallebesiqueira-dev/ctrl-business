"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Mail, MapPin, MoreHorizontal, Phone } from "lucide-react";
import { LeadStatusSelect } from "@/components/leads/status-select";
import { NotesEditor } from "@/components/leads/notes-editor";
import type { InboxLead } from "@/server/messages-dashboard";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function ContactPanel({
  lead,
  fallbackName,
  onClose,
}: {
  lead: InboxLead | null;
  fallbackName: string;
  onClose?: () => void;
}) {
  const t = useTranslations("messagesInbox");
  const tLeads = useTranslations("leads");
  const [tab, setTab] = useState<"details" | "notes">("details");
  const name = lead?.companyName ?? fallbackName;
  const location = [lead?.city, lead?.country].filter(Boolean).join(", ");
  const tags = [lead?.industry, lead ? tLeads(`status.${lead.status}`) : null].filter(
    (value): value is string => Boolean(value)
  );

  return (
    <aside className="flex h-full min-h-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#1e3a5f] text-sm font-bold text-white">
            {initials(name || "C")}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{name}</p>
            <p className="text-xs text-ink-faint">{t("companyLabel")}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {lead && (
            <Link
              href={`/app/leads/${lead.id}`}
              className="rounded-full p-1.5 text-ink-faint hover:bg-surface hover:text-ink"
              aria-label={t("openLead")}
              title={t("openLead")}
            >
              <MoreHorizontal className="size-4" />
            </Link>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-2 py-1 text-xs font-semibold text-brand-700 lg:hidden"
            >
              {t("closeDetails")}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 rounded-full bg-[#f4f1fb] p-1">
        <button
          type="button"
          onClick={() => setTab("details")}
          className={cn(
            "rounded-full py-1.5 text-xs font-semibold",
            tab === "details" ? "bg-brand-600 text-white" : "text-ink-soft"
          )}
        >
          {t("tabDetails")}
        </button>
        <button
          type="button"
          onClick={() => setTab("notes")}
          className={cn(
            "rounded-full py-1.5 text-xs font-semibold",
            tab === "notes" ? "bg-brand-600 text-white" : "text-ink-soft"
          )}
        >
          {t("tabNotes")}
        </button>
      </div>

      {tab === "details" ? (
        <div className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto">
          <ul className="space-y-2.5 text-sm text-ink">
            <li className="flex items-center gap-2">
              <Phone className="size-4 text-brand-600" />
              <span className="truncate">{lead?.phone || "—"}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 text-brand-600" />
              <span className="truncate">{lead?.email || "—"}</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-brand-600" />
              <span className="truncate">{location || lead?.address || "—"}</span>
            </li>
          </ul>

          <div>
            <p className="text-xs font-bold text-ink">{t("tags")}</p>
            {tags.length === 0 ? (
              <p className="mt-2 text-xs text-ink-faint">{t("noTags")}</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-ink">{t("opportunity")}</p>
            {lead ? (
              <div className="mt-2 rounded-2xl border border-brand-100 bg-[#faf8ff] p-3">
                <p className="text-sm font-semibold text-ink">
                  {lead.industry || lead.companyName}
                </p>
                <p className="mt-1 text-xs text-ink-soft">{t("dealValueEmpty")}</p>
                <div className="mt-3">
                  <LeadStatusSelect leadId={lead.id} status={lead.status} />
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-ink-faint">{t("noLeadLinked")}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
          {lead ? (
            <NotesEditor leadId={lead.id} initialNotes={lead.notes ?? ""} />
          ) : (
            <p className="text-sm text-ink-faint">{t("noLeadLinked")}</p>
          )}
        </div>
      )}
    </aside>
  );
}
