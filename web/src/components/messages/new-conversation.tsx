"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { openConversationForLead } from "@/server/conversations";

type LeadOption = {
  id: string;
  companyName: string;
  email: string | null;
  phone: string | null;
};

export function NewConversationButton({ leads }: { leads: LeadOption[] }) {
  const t = useTranslations("messagesInbox");
  const [open, setOpen] = useState(false);
  const [leadId, setLeadId] = useState(leads[0]?.id ?? "");
  const selected = leads.find((lead) => lead.id === leadId) ?? leads[0];
  const [channel, setChannel] = useState<"email" | "whatsapp">(
    selected?.email ? "email" : "whatsapp"
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (!selected) return;
    const nextChannel =
      channel === "whatsapp" && selected.phone
        ? "whatsapp"
        : selected.email
          ? "email"
          : "whatsapp";
    setPending(true);
    setError(null);
    try {
      await openConversationForLead(selected.id, nextChannel);
    } catch {
      setPending(false);
      setError(t("startFailed"));
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#9333EA] text-white shadow-[0_10px_18px_-10px_rgb(124_58_237_/_0.9)]"
        aria-label={t("newConversation")}
        title={t("newConversation")}
      >
        <Plus className="size-4" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-64 rounded-2xl border border-brand-100 bg-white p-3 shadow-[0_18px_40px_-18px_rgb(76_29_149_/_0.45)]">
          {leads.length === 0 ? (
            <p className="text-xs text-ink-soft">{t("noLeadsToContact")}</p>
          ) : (
            <div className="space-y-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                {t("chooseLead")}
                <select
                  value={selected?.id ?? ""}
                  onChange={(e) => {
                    const next = leads.find((lead) => lead.id === e.target.value);
                    setLeadId(e.target.value);
                    setChannel(next?.email ? "email" : "whatsapp");
                  }}
                  className="mt-1 h-9 w-full rounded-xl border border-brand-100 bg-white px-2 text-sm text-ink"
                >
                  {leads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.companyName}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!selected?.email}
                  onClick={() => setChannel("email")}
                  className={`flex-1 rounded-full px-2 py-1.5 text-xs font-semibold ${
                    channel === "email" ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
                  } disabled:opacity-40`}
                >
                  {t("channelEmail")}
                </button>
                <button
                  type="button"
                  disabled={!selected?.phone}
                  onClick={() => setChannel("whatsapp")}
                  className={`flex-1 rounded-full px-2 py-1.5 text-xs font-semibold ${
                    channel === "whatsapp"
                      ? "bg-brand-600 text-white"
                      : "bg-brand-50 text-brand-700"
                  } disabled:opacity-40`}
                >
                  {t("channelWhatsapp")}
                </button>
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="button"
                disabled={pending || !selected}
                onClick={start}
                className="h-9 w-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-xs font-semibold text-white disabled:opacity-50"
              >
                {pending ? t("starting") : t("startConversation")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
