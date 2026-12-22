"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Building2 } from "lucide-react";
import { updateLeadStatus, type LeadStatus } from "@/server/leads";
import { cn } from "@/lib/utils";

export type PipelineLead = {
  id: string;
  companyName: string;
  industry: string | null;
  status: LeadStatus;
  score: number | null;
  city: string | null;
};

const COLUMNS = [
  {
    key: "new",
    statuses: ["new", "to_verify"] as LeadStatus[],
    dropStatus: "new" as LeadStatus,
    tint: "bg-slate-50",
    pill: "bg-slate-200 text-slate-700",
  },
  {
    key: "qualification",
    statuses: ["qualified", "contacted"] as LeadStatus[],
    dropStatus: "qualified" as LeadStatus,
    tint: "bg-violet-50",
    pill: "bg-violet-100 text-violet-700",
  },
  {
    key: "proposal",
    statuses: ["interested"] as LeadStatus[],
    dropStatus: "interested" as LeadStatus,
    tint: "bg-amber-50",
    pill: "bg-amber-100 text-amber-800",
  },
  {
    key: "negotiation",
    statuses: ["negotiation"] as LeadStatus[],
    dropStatus: "negotiation" as LeadStatus,
    tint: "bg-sky-50",
    pill: "bg-sky-100 text-sky-700",
  },
  {
    key: "customer",
    statuses: ["customer"] as LeadStatus[],
    dropStatus: "customer" as LeadStatus,
    tint: "bg-emerald-50",
    pill: "bg-emerald-100 text-emerald-700",
  },
] as const;

export function PipelineBoard({ leads }: { leads: PipelineLead[] }) {
  const t = useTranslations("leads");
  const router = useRouter();
  const [draggingId, setDraggingId] = useState<string | null>(null);

  async function onDrop(status: LeadStatus) {
    if (!draggingId) return;
    const lead = leads.find((item) => item.id === draggingId);
    setDraggingId(null);
    if (!lead || lead.status === status) return;
    await updateLeadStatus(draggingId, status);
    router.refresh();
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {COLUMNS.map((column) => {
        const items = leads.filter((lead) => column.statuses.includes(lead.status));
        return (
          <section
            key={column.key}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => onDrop(column.dropStatus)}
            className={cn("min-w-[180px] flex-1 rounded-2xl p-3", column.tint)}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink">{t(`pipeline.${column.key}`)}</h3>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", column.pill)}>
                {items.length}
              </span>
            </div>
            <ul className="space-y-2">
              {items.slice(0, 4).map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/app/leads/${lead.id}`}
                    draggable
                    onDragStart={() => setDraggingId(lead.id)}
                    onDragEnd={() => setDraggingId(null)}
                    className="block rounded-xl bg-white p-2.5 shadow-[0_8px_18px_-16px_rgb(76_29_149_/_0.45)]"
                  >
                    <span className="flex items-start gap-2">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                        <Building2 className="size-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-ink">
                          {lead.companyName}
                        </span>
                        <span className="block truncate text-[11px] text-ink-faint">
                          {lead.score !== null
                            ? t("scoreValue", { score: lead.score })
                            : (lead.city ?? lead.industry ?? "—")}
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
