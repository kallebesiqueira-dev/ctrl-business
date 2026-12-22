import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  BarChart3,
  Mail,
  MousePointerClick,
  Send,
  Star,
  Users,
} from "lucide-react";
import { CampaignBoard } from "@/components/campaigns/campaign-board";
import { CampaignChart } from "@/components/campaigns/campaign-chart";
import { getEmailMarketingDashboard } from "@/server/email-marketing-dashboard";
import { listSegmentsWithCounts } from "@/server/segments";

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

function formatRate(value: number, locale: string) {
  return `${new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT", {
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

export default async function EmailMarketingPage({
  searchParams,
}: {
  searchParams: Promise<{ segment?: string }>;
}) {
  const t = await getTranslations("campaigns");
  const locale = await getLocale();
  const { segment } = await searchParams;
  const [dashboard, segments] = await Promise.all([
    getEmailMarketingDashboard(),
    listSegmentsWithCounts(),
  ]);

  const kpis = [
    {
      key: "sent",
      icon: Send,
      value: formatCount(dashboard.sentCampaigns, locale),
      delta: dashboard.sentCampaignsDelta,
      showDelta: dashboard.sentCampaigns > 0,
    },
    {
      key: "recipients",
      icon: Users,
      value: formatCount(dashboard.recipients, locale),
      delta: dashboard.recipientsDelta,
      showDelta: dashboard.recipients > 0,
    },
    {
      key: "opens",
      icon: Mail,
      value: formatRate(dashboard.openRate, locale),
      delta: dashboard.openRateDelta,
      showDelta: dashboard.openRate > 0,
    },
    {
      key: "clicks",
      icon: MousePointerClick,
      value: formatRate(dashboard.clickRate, locale),
      delta: 0,
      showDelta: false,
    },
    {
      key: "conversions",
      icon: Star,
      value: formatRate(dashboard.conversionRate, locale),
      delta: 0,
      showDelta: false,
    },
  ] as const;

  return (
    <div className="space-y-3 overflow-x-hidden pb-16">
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
            src="/email-marketing/hero-cutout.webp"
            alt={t("heroAlt")}
            fill
            priority
            unoptimized
            className="object-contain object-right p-2"
            sizes="(min-width: 1024px) 52vw, 100vw"
          />
        </div>
        <div className="relative grid items-center gap-2 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,48%)] lg:gap-4 lg:px-7 lg:py-5">
          <div className="relative z-10 min-w-0 lg:py-1">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <Mail className="size-4" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-1.5 max-w-xl text-[1.55rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-white lg:mt-2 xl:text-[1.9rem]">
              {t("titleLead")}
              <br />
              <span className="text-[#ddd6fe]">{t("titleHighlight")}</span>
            </h1>
            <p className="mt-1.5 max-w-lg text-[14px] leading-relaxed text-white/90 lg:mt-2">
              {t("subtitle")}
            </p>
          </div>
          <div className="relative mx-auto h-28 w-full max-w-md lg:hidden">
            <Image
              src="/email-marketing/hero-cutout.webp"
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
            className="flex items-center gap-3 rounded-[22px] border border-brand-100/70 bg-white px-3 py-2.5 shadow-[0_10px_24px_-20px_rgb(76_29_149_/_0.4)]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium leading-tight text-ink-soft">{t(`kpis.${key}`)}</p>
              <div className="mt-0.5 flex items-end gap-1.5">
                <p className="text-[1.15rem] font-extrabold leading-none tracking-tight text-ink">
                  {value}
                </p>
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

      <CampaignBoard
        campaigns={dashboard.campaigns}
        segments={segments.map((item) => ({ id: item.id, name: item.name }))}
        initialSegmentId={segment}
      />

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <section className="flex h-full flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <BarChart3 className="size-4 text-brand-600" />
            {t("trend")}
          </h2>
          <CampaignChart points={dashboard.chart} />
        </section>

        <section className="flex h-full flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Users className="size-4 text-brand-600" />
              {t("audience")}
            </h2>
            <Link
              href="/app/segments"
              className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
            >
              {t("manageSegments")} →
            </Link>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2">
            {[
              { key: "allContacts", value: dashboard.contacts },
              { key: "activeLeads", value: dashboard.activeLeads },
              { key: "customers", value: dashboard.customers },
            ].map((item) => (
              <article
                key={item.key}
                className="rounded-2xl border border-brand-100 bg-[#faf8ff] px-3 py-4 text-center"
              >
                <p className="text-[11px] font-medium text-ink-soft">{t(`audienceStats.${item.key}`)}</p>
                <p className="mt-2 text-xl font-extrabold text-ink">
                  {formatCount(item.value, locale)}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
