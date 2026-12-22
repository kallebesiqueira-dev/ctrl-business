import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  CalendarCheck,
  CheckSquare,
  Clock,
  Coins,
  Handshake,
  Mail,
  Phone,
  Search,
  Target,
  Users,
} from "lucide-react";
import { NewLeadForm } from "@/components/leads/new-lead-form";
import { PipelineBoard } from "@/components/leads/pipeline-board";
import { NextActions } from "@/components/leads/next-actions";
import { LeadStatusSelect } from "@/components/leads/status-select";
import { listLeads, leadStatusCounts, type LeadStatus } from "@/server/leads";
import { getLeadsDashboard } from "@/server/leads-dashboard";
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

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

function formatEuro(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-IE" : "it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function activityIcon(type: string) {
  switch (type) {
    case "message":
      return Mail;
    case "appointment":
      return CalendarCheck;
    case "created":
    case "status_change":
    case "ai_qualification":
    case "note":
    case "follow_up_suggestion":
      return Phone;
    default:
      return Clock;
  }
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; view?: string }>;
}) {
  const params = await searchParams;
  const t = await getTranslations("leads");
  const locale = await getLocale();
  const status = STATUSES.includes(params.status as LeadStatus)
    ? (params.status as LeadStatus)
    : undefined;
  const tableView = params.view === "table";

  const [dashboard, table, counts] = await Promise.all([
    getLeadsDashboard(),
    listLeads({ q: params.q, status, page: params.page ? Number(params.page) : 1 }),
    leadStatusCounts(),
  ]);

  const buildQuery = (overrides: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = {
      q: params.q,
      status: params.status,
      view: params.view,
      page: params.page,
      ...overrides,
    };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `?${s}` : "";
  };

  const pages = Math.max(1, Math.ceil(table.total / table.pageSize));
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  const actions = dashboard.upcomingEvents.map((event) => {
    const start = new Date(event.startsAt);
    const sameDay = start.toDateString() === now.toDateString();
    const nextDay = start.toDateString() === tomorrow.toDateString();
    return {
      id: event.id,
      title: event.title,
      href: event.leadId ? `/app/leads/${event.leadId}` : "/app/calendar",
      tone: sameDay ? ("today" as const) : nextDay ? ("tomorrow" as const) : ("later" as const),
      dueLabel: sameDay
        ? t("dueToday")
        : nextDay
          ? t("dueTomorrow")
          : new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
              day: "numeric",
              month: "short",
            }).format(start),
    };
  });

  const kpis = [
    { key: "total", icon: Users, value: formatCount(dashboard.total, locale), delta: dashboard.totalDelta, showDelta: dashboard.total > 0 },
    { key: "active", icon: Target, value: formatCount(dashboard.active, locale), delta: dashboard.activeDelta, showDelta: dashboard.active > 0 },
    { key: "customers", icon: Handshake, value: formatCount(dashboard.customers, locale), delta: dashboard.customersDelta, showDelta: dashboard.customers > 0 },
    { key: "opportunities", icon: Target, value: formatCount(dashboard.opportunities, locale), delta: dashboard.opportunitiesDelta, showDelta: dashboard.opportunities > 0 },
    { key: "dealValue", icon: Coins, value: formatEuro(0, locale), delta: 0, showDelta: false },
  ] as const;

  return (
    <div className="space-y-4 pb-24">
      <section className="relative overflow-hidden rounded-3xl shadow-[0_18px_40px_-24px_rgb(76_29_149_/_0.7)]">
        <Image
          src="/images/prospezione-hero-bg.webp"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#4c1d95]/55 via-[#5b21b6]/22 to-transparent lg:w-[62%]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] lg:block">
          <Image
            src="/leads/hero-cutout.webp"
            alt={t("heroAlt")}
            fill
            priority
            unoptimized
            className="object-contain object-right p-2"
            sizes="(min-width: 1024px) 52vw, 100vw"
          />
        </div>
        <div className="relative grid items-center gap-2 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,48%)] lg:gap-4 lg:px-7 lg:py-6">
          <div className="relative z-10 min-w-0 lg:py-2">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <Users className="size-4" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-2 max-w-xl text-[1.7rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-white lg:mt-3 xl:text-[2.05rem]">
              {t("titleLead")}
              <br />
              {t("titleHighlight")}
            </h1>
            <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-white/90 lg:mt-3">
              {t("subtitle")}
            </p>
          </div>
          <div className="relative mx-auto h-32 w-full max-w-md lg:hidden">
            <Image
              src="/leads/hero-cutout.webp"
              alt={t("heroAlt")}
              fill
              unoptimized
              className="object-contain object-center"
              sizes="100vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {kpis.map(({ key, icon: Icon, value, delta, showDelta }) => (
          <article
            key={key}
            className="flex items-center gap-3 rounded-[22px] border border-brand-100/70 bg-white px-3 py-3 shadow-[0_10px_24px_-20px_rgb(76_29_149_/_0.4)]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-ink-soft">{t(`kpis.${key}`)}</p>
              <div className="mt-0.5 flex items-end gap-1.5">
                <p className="text-[1.2rem] font-extrabold leading-none tracking-tight text-ink">{value}</p>
                {showDelta && (
                  <span className="mb-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">
                    {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form method="GET" action="/app/leads" className="relative w-full max-w-sm">
          {status && <input type="hidden" name="status" value={status} />}
          {tableView && <input type="hidden" name="view" value="table" />}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-full border border-brand-100 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-none"
          />
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/app/leads${buildQuery({ view: tableView ? undefined : "table", page: undefined })}`}
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-700 shadow-card"
          >
            {tableView ? t("viewPipeline") : t("viewTable")}
          </Link>
          <NewLeadForm />
        </div>
      </div>

      {tableView && (
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/app/leads${buildQuery({ status: undefined, page: undefined })}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold",
              !status ? "bg-ink text-white" : "bg-white text-ink-soft"
            )}
          >
            {t("allStatuses")} · {Object.values(counts).reduce((sum, value) => sum + (value ?? 0), 0)}
          </Link>
          {STATUSES.map((item) => (
            <Link
              key={item}
              href={`/app/leads${buildQuery({ status: item, page: undefined })}`}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold",
                status === item ? "bg-brand-600 text-white" : "bg-white text-ink-soft"
              )}
            >
              {t(`status.${item}`)} · {counts[item] ?? 0}
            </Link>
          ))}
        </div>
      )}

      {tableView ? (
        <section className="overflow-x-auto rounded-[24px] bg-white shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          {table.rows.length === 0 ? (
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
                {table.rows.map((lead) => (
                  <tr key={lead.id} className="border-b border-brand-100/40 last:border-0">
                    <td className="px-6 py-3">
                      <Link href={`/app/leads/${lead.id}`} className="font-semibold text-ink hover:text-brand-600">
                        {lead.companyName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{lead.city ?? "—"}</td>
                    <td className="px-4 py-3 text-ink-soft">{lead.email ?? lead.phone ?? "—"}</td>
                    <td className="px-4 py-3">{lead.score ?? "—"}</td>
                    <td className="px-6 py-3">
                      <LeadStatusSelect leadId={lead.id} status={lead.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-between px-6 py-3 text-sm text-ink-soft">
              <span>{t("total", { count: table.total })}</span>
              <span>{t("pageOf", { page: table.page, pages })}</span>
            </div>
          )}
        </section>
      ) : (
        <section id="pipeline" className="rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <CheckSquare className="size-4 text-brand-600" />
              {t("pipelineTitle")}
            </h2>
            <a href="#pipeline" className="text-sm font-semibold text-brand-700">
              {t("viewPipeline")} →
            </a>
          </div>
          {dashboard.pipelineLeads.length === 0 ? (
            <p className="text-sm text-ink-soft">{t("empty")}</p>
          ) : (
            <PipelineBoard
              leads={dashboard.pipelineLeads.filter((lead) => {
                if (status && lead.status !== status) return false;
                if (!params.q) return true;
                const q = params.q.toLowerCase();
                return (
                  lead.companyName.toLowerCase().includes(q) ||
                  (lead.industry ?? "").toLowerCase().includes(q)
                );
              })}
            />
          )}
        </section>
      )}

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <section className="flex h-full flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <Clock className="size-4 text-brand-600" />
            {t("activities")}
          </h2>
          {dashboard.activities.length === 0 ? (
            <p className="text-sm text-ink-soft">{t("noActivities")}</p>
          ) : (
            <ul className="space-y-3">
              {dashboard.activities.map((activity) => {
                const Icon = activityIcon(activity.type);
                return (
                  <li key={activity.id} className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Icon className="size-4" />
                    </span>
                    <Link href={`/app/leads/${activity.leadId}`} className="min-w-0 flex-1 truncate text-sm text-ink">
                      {t(`activityType.${activity.type}` as "activityType.created")}: {activity.companyName}
                    </Link>
                    <span className="shrink-0 text-xs text-ink-faint">
                      {new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(activity.createdAt)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="flex h-full flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <CheckSquare className="size-4 text-brand-600" />
            {t("nextActions")}
          </h2>
          <NextActions items={actions} />
        </section>
      </div>
    </div>
  );
}
