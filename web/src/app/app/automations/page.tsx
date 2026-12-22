import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Play, Settings, Target, Users, Zap } from "lucide-react";
import { AutomationsBoard } from "@/components/automations/automations-board";
import { getAutomationsDashboard } from "@/server/automations-dashboard";

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

export default async function AutomationsPage() {
  const t = await getTranslations("automations");
  const locale = await getLocale();
  const dashboard = await getAutomationsDashboard();

  const kpis = [
    {
      key: "active" as const,
      icon: Settings,
      value: formatCount(dashboard.kpis.active, locale),
      delta: dashboard.kpis.activeDelta,
      showDelta: false,
    },
    {
      key: "executions" as const,
      icon: Play,
      value: formatCount(dashboard.kpis.executions, locale),
      delta: dashboard.kpis.executionsDelta,
      showDelta: dashboard.kpis.executions > 0 || dashboard.kpis.executionsDelta !== 0,
    },
    {
      key: "leads" as const,
      icon: Users,
      value: formatCount(dashboard.kpis.leads, locale),
      delta: dashboard.kpis.leadsDelta,
      showDelta: dashboard.kpis.leads > 0 || dashboard.kpis.leadsDelta !== 0,
    },
    {
      key: "conversions" as const,
      icon: Target,
      value: formatCount(dashboard.kpis.conversions, locale),
      delta: dashboard.kpis.conversionsDelta,
      showDelta: dashboard.kpis.conversions > 0 || dashboard.kpis.conversionsDelta !== 0,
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
            src="/automations/hero-cutout.webp"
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
              <Zap className="size-4" />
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
              src="/automations/hero-cutout.webp"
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

      <AutomationsBoard
        automations={dashboard.automations}
        executions={dashboard.executions}
        locale={locale}
      />
    </div>
  );
}
