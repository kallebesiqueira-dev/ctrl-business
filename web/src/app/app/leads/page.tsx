import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LeadStatusSelect } from "@/components/leads/status-select";
import { NewLeadForm } from "@/components/leads/new-lead-form";
import { listLeads, leadStatusCounts, type LeadStatus } from "@/server/leads";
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

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const t = await getTranslations("leads");
  const status = STATUSES.includes(params.status as LeadStatus)
    ? (params.status as LeadStatus)
    : undefined;

  const [{ rows, total, page, pageSize }, counts] = await Promise.all([
    listLeads({ q: params.q, status, page: params.page ? Number(params.page) : 1 }),
    leadStatusCounts(),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const buildQuery = (overrides: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { q: params.q, status: params.status, ...overrides };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          {t("title").split(" ").slice(0, -3).join(" ")}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(-3).join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>

        {/* Pipeline counters — real per-status counts */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href={`/app/leads${buildQuery({ status: undefined, page: undefined })}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              !status ? "bg-ink text-card" : "bg-surface text-ink-soft hover:text-ink"
            )}
          >
            {t("allStatuses")} · {Object.values(counts).reduce((a, b) => a + (b ?? 0), 0)}
          </Link>
          {STATUSES.map((s) => (
            <Link
              key={s}
              href={`/app/leads${buildQuery({ status: s, page: undefined })}`}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                status === s
                  ? "gradient-brand text-white"
                  : "bg-surface text-ink-soft hover:text-ink"
              )}
            >
              {t(`status.${s}`)} · {counts[s] ?? 0}
            </Link>
          ))}
        </div>
      </Card>

      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <form method="GET" action="/app/leads" className="relative w-full max-w-sm">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-full border border-brand-100 bg-card pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-none"
          />
        </form>
        <NewLeadForm />
      </div>

      <Card className="overflow-x-auto p-0">
        {rows.length === 0 ? (
          <p className="p-8 text-sm text-ink-faint">{t("empty")}</p>
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-brand-100/60 text-left text-xs uppercase tracking-wide text-ink-faint">
                <th className="px-6 py-3 font-semibold">{t("company")}</th>
                <th className="px-4 py-3 font-semibold">{t("cityCol")}</th>
                <th className="px-4 py-3 font-semibold">{t("contactsCol")}</th>
                <th className="px-4 py-3 font-semibold">{t("scoreCol")}</th>
                <th className="px-6 py-3 font-semibold">{t("statusCol")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lead) => (
                <tr
                  key={lead.id}
                  className="border-b border-brand-100/40 last:border-0 hover:bg-surface/60"
                >
                  <td className="px-6 py-3">
                    <Link
                      href={`/app/leads/${lead.id}`}
                      className="font-semibold text-ink hover:text-brand-600"
                    >
                      {lead.companyName}
                    </Link>
                    {lead.industry && (
                      <span className="block text-xs text-ink-faint">{lead.industry}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{lead.city ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    <span className="block max-w-48 truncate">{lead.email ?? lead.phone ?? "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    {lead.score !== null ? (
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-bold",
                          lead.score >= 70
                            ? "bg-positive-soft text-positive"
                            : lead.score >= 40
                              ? "bg-amber-50 text-amber-700"
                              : "bg-surface text-ink-faint"
                        )}
                      >
                        {lead.score}
                      </span>
                    ) : (
                      <span className="text-ink-faint">—</span>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    <LeadStatusSelect leadId={lead.id} status={lead.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm text-ink-soft">
          <span>{t("total", { count: total })}</span>
          <div className="flex items-center gap-2">
            {page > 1 && (
              <Link
                href={`/app/leads${buildQuery({ page: String(page - 1) })}`}
                className="rounded-full bg-card px-4 py-1.5 font-semibold shadow-card hover:text-brand-600"
              >
                {t("prev")}
              </Link>
            )}
            <span className="text-xs">{t("pageOf", { page, pages })}</span>
            {page < pages && (
              <Link
                href={`/app/leads${buildQuery({ page: String(page + 1) })}`}
                className="rounded-full bg-card px-4 py-1.5 font-semibold shadow-card hover:text-brand-600"
              >
                {t("next")}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
