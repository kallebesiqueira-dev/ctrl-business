import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Layers, Mail, Send, Target, Users } from "lucide-react";
import { SegmentsBoard } from "@/components/segments/segments-board";
import { getSegmentsDashboard } from "@/server/segments-dashboard";

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

function formatRate(value: number, locale: string) {
  return `${new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT", {
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

export default async function SegmentsPage() {
  const t = await getTranslations("segments");
  const locale = await getLocale();
  const dashboard = await getSegmentsDashboard();

  const kpis = [
    {
      key: "total" as const,
      icon: Users,
      value: formatCount(dashboard.kpis.total, locale),
    },
    {
      key: "contacts" as const,
      icon: Users,
      value: formatCount(dashboard.kpis.segmentedContacts, locale),
    },
    {
      key: "campaigns" as const,
      icon: Send,
      value: formatCount(dashboard.kpis.sentCampaigns, locale),
    },
    {
      key: "openRate" as const,
      icon: Mail,
      value: formatRate(dashboard.kpis.openRate, locale),
    },
    {
      key: "conversion" as const,
      icon: Target,
      value: formatRate(dashboard.kpis.conversionRate, locale),
    },
  ];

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
            src="/segments/hero-cutout.webp"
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
              <Layers className="size-4" />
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
          </div>
          <div className="relative mx-auto h-24 w-full max-w-md lg:hidden">
            <Image
              src="/segments/hero-cutout.webp"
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
        {kpis.map(({ key, icon: Icon, value }) => (
          <article
            key={key}
            className="flex items-center gap-3 rounded-[22px] border border-brand-100/70 bg-white px-3 py-2.5 shadow-[0_10px_24px_-20px_rgb(76_29_149_/_0.4)]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium leading-tight text-ink-soft">{t(`kpis.${key}`)}</p>
              <p className="mt-0.5 text-[1.15rem] font-extrabold leading-none tracking-tight text-ink">
                {value}
              </p>
            </div>
          </article>
        ))}
      </section>

      <SegmentsBoard segments={dashboard.segments} locale={locale} />
    </div>
  );
}
