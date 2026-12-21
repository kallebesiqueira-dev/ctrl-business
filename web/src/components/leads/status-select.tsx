"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { updateLeadStatus, type LeadStatus } from "@/server/leads";
import { cn } from "@/lib/utils";

const STATUSES: LeadStatus[] = [
  "new",
  "to_verify",
  "qualified",
  "contacted",
  "interested",
  "negotiation",
  "customer",
  "not_interested",
];

const STATUS_COLOR: Record<LeadStatus, string> = {
  new: "bg-brand-50 text-brand-700",
  to_verify: "bg-amber-50 text-amber-700",
  qualified: "bg-positive-soft text-positive",
  contacted: "bg-sky-50 text-sky-700",
  interested: "bg-violet-50 text-violet-700",
  negotiation: "bg-orange-50 text-orange-700",
  customer: "bg-positive-soft text-positive",
  not_interested: "bg-surface text-ink-faint",
};

export function LeadStatusSelect({
  leadId,
  status,
}: {
  leadId: string;
  status: LeadStatus;
}) {
  const t = useTranslations("leads.status");
  const [isPending, startTransition] = useTransition();

  return (
    <select
      value={status}
      disabled={isPending}
      onChange={(e) =>
        startTransition(() => updateLeadStatus(leadId, e.target.value as LeadStatus))
      }
      className={cn(
        "cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5 text-xs font-semibold focus:outline-2 focus:outline-brand-300 disabled:opacity-60",
        STATUS_COLOR[status]
      )}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {t(s)}
        </option>
      ))}
    </select>
  );
}
