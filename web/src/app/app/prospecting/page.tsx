import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Building2,
  CalendarCheck,
  Crosshair,
  Layers,
  MapPin,
  Search,
  Send,
  Sparkles,
  Target,
  UserRoundSearch,
  Users,
} from "lucide-react";
import { ProspectingSearchForm } from "@/components/prospecting/search-form";
import { JobList, type JobView } from "@/components/prospecting/job-list";
import { LeadsMapLazy } from "@/components/prospecting/leads-map-lazy";
import { LeadRowActions } from "@/components/prospecting/lead-row-actions";
import { listScrapingJobs } from "@/server/scraper/jobs";
import { leadsGeoJson } from "@/server/leads";
import { getProspectingDashboard } from "@/server/prospecting-dashboard";
import { cn } from "@/lib/utils";

const STATUS_PILL: Record<string, string> = {
  new: "bg-sky-50 text-sky-700",
  to_verify: "bg-amber-50 text-amber-700",
  qualified: "bg-violet-50 text-violet-700",
  contacted: "bg-emerald-50 text-emerald-700",
  interested: "bg-emerald-50 text-emerald-700",
  negotiation: "bg-brand-50 text-brand-700",
  customer: "bg-emerald-50 text-emerald-700",
  not_interested: "bg-surface text-ink-faint",
};

const AVATAR_TONES = [
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-800",
  "bg-cyan-100 text-cyan-700",
  "bg-fuchsia-100 text-fuchsia-700",
  "bg-emerald-100 text-emerald-700",
];

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

function locationLabel(city: string | null, country: string | null) {
  return [city, country].filter(Boolean).join(", ");
}

export default async function ProspectingPage() {
  const t = await getTranslations("prospecting");
  const tLeads = await getTranslations("leads");
  const locale = await getLocale();
  const [dashboard, jobs, geo] = await Promise.all([
    getProspectingDashboard(),
    listScrapingJobs(),
    leadsGeoJson(),
  ]);

  const jobViews: JobView[] = jobs.map((j) => ({
    id: j.id,
    query: j.query,
    status: j.status,
    resultCount: j.resultCount,
    createdAt: j.createdAt.toISOString(),
  }));

  const kpis = [
    {
      key: "found",
      icon: Target,
      value: dashboard.found,
      delta: dashboard.foundDelta,
    },
    {
      key: "qualified",
      icon: Users,
      value: dashboard.qualified,
      delta: dashboard.qualifiedDelta,
    },
    {
      key: "contacted",
      icon: Send,
      value: dashboard.contacted,
      delta: dashboard.contactedDelta,
    },
    {
      key: "replies",
      icon: CalendarCheck,
      value: dashboard.replies,
      delta: dashboard.repliesDelta,
    },
  ] as const;

  const steps = [
    { key: "target" as const, icon: Search },
    { key: "find" as const, icon: Layers },
    { key: "collect" as const, icon: UserRoundSearch },
    { key: "qualify" as const, icon: Sparkles },
    { key: "campaign" as const, icon: Send },
  ];

  return (
    <div className="space-y-4">
      <section className="prospecting-hero-glow relative overflow-hidden rounded-[28px] shadow-[0_12px_32px_-22px_rgb(76_29_149_/_0.35)]">
        <div className="prospecting-hero-visual pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] lg:block">
          <Image
            src="/prospecting/hero.webp"
            alt={t("heroAlt")}
            fill
            priority
            className="object-contain object-right"
            sizes="(min-width: 1024px) 52vw, 100vw"
          />
        </div>

        <div className="relative grid items-center gap-4 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,46%)] lg:px-7 lg:py-6">
          <div className="relative z-10 min-w-0 py-1 lg:py-2">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              <Sparkles className="size-4" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-3 max-w-xl text-[1.75rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink xl:text-[2.15rem]">
              {t("titleLead")}
              <br />
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#9333EA] bg-clip-text text-transparent">
                {t("titleHighlight")}
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-soft">
              {t("subtitle")}
            </p>
          </div>
          <div className="relative mx-auto h-40 w-full max-w-md overflow-hidden rounded-[22px] bg-[#f6f2ff] lg:hidden">
            <Image
              src="/prospecting/hero.webp"
              alt={t("heroAlt")}
              fill
              className="object-contain object-center"
              sizes="100vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map(({ key, icon: Icon, value, delta }) => (
          <article
            key={key}
            className="flex items-center gap-3 rounded-[22px] border border-brand-100/70 bg-white px-3 py-3 shadow-[0_10px_24px_-20px_rgb(76_29_149_/_0.4)] sm:px-4"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-ink-soft">{t(`kpis.${key}`)}</p>
              <div className="mt-0.5 flex items-end gap-2">
                <p className="text-[1.45rem] font-extrabold leading-none tracking-tight text-ink">
                  {formatCount(value, locale)}
                </p>
                {value > 0 && (
                  <span className="mb-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600">
                    {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <section className="rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
            <h2 className="text-base font-bold text-ink">{t("howItWorks")}</h2>
            <ol className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.key} className="contents">
                    <div className="flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 shadow-[inset_0_0_0_1px_rgb(124_58_237_/_0.12)]">
                        <Icon className="size-4" />
                      </span>
                      <span className="max-w-[7.5rem] text-[12px] font-semibold leading-tight text-ink">
                        {t(`steps.${step.key}`)}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <span className="hidden px-1 pt-2 text-lg font-semibold text-brand-400 sm:block" aria-hidden>
                        →
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
                <Building2 className="size-4 text-brand-600" />
                {t("latestLeads")}
              </h2>
              <Link
                href="/app/leads"
                className="text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                {t("viewAll")} →
              </Link>
            </div>

            {dashboard.latestLeads.length === 0 ? (
              <div className="rounded-2xl bg-[#f8f6fd] px-4 py-8 text-center">
                <Crosshair className="mx-auto size-6 text-brand-400" />
                <p className="mt-2 text-sm text-ink-soft">{t("noLeads")}</p>
              </div>
            ) : (
              <ul className="divide-y divide-brand-50">
                {dashboard.latestLeads.map((lead, index) => {
                  const location = locationLabel(lead.city, lead.country);
                  return (
                    <li
                      key={lead.id}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold",
                            AVATAR_TONES[index % AVATAR_TONES.length]
                          )}
                        >
                          {lead.companyName.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/app/leads/${lead.id}`}
                            className="block truncate text-sm font-semibold text-ink hover:text-brand-700"
                          >
                            {lead.companyName}
                          </Link>
                          <p className="truncate text-xs text-ink-faint">
                            {lead.industry ?? "—"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <p className="inline-flex min-w-0 items-center gap-1 text-xs text-ink-soft">
                          <MapPin className="size-3.5 shrink-0 text-ink-faint" />
                          <span className="truncate">{location || "—"}</span>
                        </p>
                        <div className="flex items-center gap-1.5">
                          {lead.score !== null && (
                            <span
                              className={cn(
                                "rounded-full px-2 py-1 text-[11px] font-bold",
                                lead.score >= 70
                                  ? "bg-positive-soft text-positive"
                                  : lead.score >= 40
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-surface text-ink-faint"
                              )}
                            >
                              {lead.score}
                            </span>
                          )}
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                              STATUS_PILL[lead.status] ?? "bg-surface text-ink-soft"
                            )}
                          >
                            {tLeads(`status.${lead.status}`)}
                          </span>
                          <LeadRowActions leadId={lead.id} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="rounded-[24px] bg-white p-5 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] xl:sticky xl:top-4">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <span className="flex size-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Search className="size-4" />
            </span>
            {t("configure")}
          </h2>
          <ProspectingSearchForm />
        </aside>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[24px] bg-white p-5 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("jobs")}
          </h2>
          <JobList jobs={jobViews} />
        </section>

        <section className="rounded-[24px] bg-white p-5 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("map")}
          </h2>
          {geo.features.length > 0 ? (
            <LeadsMapLazy data={geo} />
          ) : (
            <div className="rounded-2xl bg-[#f8f6fd] px-4 py-8 text-center">
              <p className="text-sm text-ink-soft">{t("noMapData")}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
