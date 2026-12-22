import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, Coins, Handshake, Target, Users } from "lucide-react";
import { AreaChart, DonutChart } from "@/components/results/charts";
import { MonthlyGoals } from "@/components/results/monthly-goals";
import { getResultsData } from "@/server/analytics";

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

function formatRate(value: number, locale: string) {
  return `${new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT", {
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

function formatEuro(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-IE" : "it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ segment?: string }>;
}) {
  const t = await getTranslations("results");
  const locale = await getLocale();
  const { segment } = await searchParams;
  const data = await getResultsData(segment);

  const kpis = [
    { key: "leads" as const, icon: Users, value: formatCount(data.kpi.leadsTotal, locale) },
    { key: "customers" as const, icon: Handshake, value: formatCount(data.kpi.customers, locale) },
    { key: "conversion" as const, icon: Target, value: formatRate(data.kpi.conversionRate, locale) },
    { key: "revenue" as const, icon: Coins, value: formatEuro(data.kpi.revenue, locale) },
  ];

  const monthLabels = data.monthlyLeads.map((month) =>
    new Intl.DateTimeFormat(locale, { month: "short" }).format(new Date(`${month.month}-01T00:00:00`))
  );
  const latestLeads = data.monthlyLeads[data.monthlyLeads.length - 1]?.count ?? 0;

  return (
    <div className="space-y-3 overflow-x-hidden pb-16">
      <section className="relative overflow-hidden rounded-3xl shadow-[0_18px_40px_-24px_rgb(76_29_149_/_0.7)] lg:min-h-[176px]">
        <Image
          src="/images/prospezione-hero-bg.webp"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#4c1d95]/55 via-[#5b21b6]/22 to-transparent lg:w-[62%]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[54%] lg:block">
          <Image
            src="/results/hero-cutout.webp"
            alt={t("heroAlt")}
            fill
            priority
            unoptimized
            className="object-contain object-right object-bottom p-1"
            sizes="(min-width: 1024px) 54vw, 100vw"
          />
        </div>
        <div className="relative grid items-center gap-2 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,48%)] lg:gap-4 lg:px-7 lg:py-6">
          <div className="relative z-10 min-w-0 lg:py-1">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <BarChart3 className="size-4" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-1.5 max-w-xl text-[1.35rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-white sm:text-[1.55rem] lg:mt-2 xl:text-[1.9rem]">
              {t("titleLead")}
              <br />
              <span className="text-[#ddd6fe]">{t("titleHighlight")}</span>
            </h1>
            <p className="mt-1.5 max-w-lg text-[14px] leading-relaxed text-white/90 lg:mt-2">
              {t("subtitle")}
            </p>
            {data.segmentName && (
              <p className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                {t("segmentFilter", { name: data.segmentName })}
              </p>
            )}
          </div>
          <div className="relative mx-auto h-24 w-full max-w-md lg:hidden">
            <Image
              src="/results/hero-cutout.webp"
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

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map(({ key, icon: Icon, value }) => (
          <article
            key={key}
            className="flex items-center gap-3 rounded-[22px] border border-brand-100/70 bg-white px-3 py-2.5 shadow-[0_10px_24px_-20px_rgb(76_29_149_/_0.4)]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium leading-tight text-ink-soft">{t(`kpi.${key}`)}</p>
              <p className="mt-0.5 text-[1.15rem] font-extrabold leading-none tracking-tight text-ink">
                {value}
              </p>
            </div>
          </article>
        ))}
      </section>

      <div className="grid items-stretch gap-3 lg:grid-cols-2">
        <section className="flex flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <BarChart3 className="size-4 text-brand-600" />
            {t("trend")}
          </h2>
          <AreaChart
            data={data.monthlyLeads.map((month) => month.count)}
            labels={monthLabels}
            callout={t("leadCallout", { count: formatCount(latestLeads, locale) })}
          />
        </section>

        <section className="flex flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <Target className="size-4 text-brand-600" />
            {t("sources")}
          </h2>
          {data.kpi.leadsTotal === 0 ? (
            <p className="text-sm text-ink-faint">{t("noData")}</p>
          ) : (
            <div className="flex flex-1 items-center">
              <DonutChart
                totalLabel={t("leadsTotal")}
                segments={data.sources.map((source) => ({
                  label: t.has(`sourceKind.${source.kind}`)
                    ? t(`sourceKind.${source.kind}`)
                    : source.kind,
                  value: source.count,
                  percent: source.percent,
                }))}
              />
            </div>
          )}
        </section>
      </div>

      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]">
        <section className="rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <BarChart3 className="size-4 text-brand-600" />
            {t("campaigns")}
          </h2>
          {data.campaigns.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("noCampaigns")}</p>
          ) : (
            <>
              <ul className="space-y-2 md:hidden">
                {data.campaigns.map((campaign) => (
                  <li key={campaign.name} className="rounded-2xl bg-surface px-3 py-3">
                    <p className="truncate text-sm font-semibold text-ink">{campaign.name}</p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {t("colLeads")}: {formatCount(campaign.leads, locale)} · {t("colConversion")}:{" "}
                      {formatRate(campaign.conversionRate, locale)}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-positive-soft px-2.5 py-1 text-xs font-semibold text-positive">
                      {formatEuro(campaign.result, locale)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                      <th className="pb-2">{t("colCampaign")}</th>
                      <th className="pb-2">{t("colLeads")}</th>
                      <th className="pb-2">{t("colConversion")}</th>
                      <th className="pb-2">{t("colResult")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.campaigns.map((campaign) => (
                      <tr key={campaign.name} className="border-t border-brand-50">
                        <td className="py-2.5 font-medium text-ink">{campaign.name}</td>
                        <td className="py-2.5 text-ink-soft">{formatCount(campaign.leads, locale)}</td>
                        <td className="py-2.5 text-ink-soft">{formatRate(campaign.conversionRate, locale)}</td>
                        <td className="py-2.5">
                          <span className="rounded-full bg-positive-soft px-2.5 py-1 text-xs font-semibold text-positive">
                            {formatEuro(campaign.result, locale)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <MonthlyGoals
          revenue={data.kpi.revenue}
          customers={data.monthlyCustomers}
          locale={locale}
        />
      </div>
    </div>
  );
}
