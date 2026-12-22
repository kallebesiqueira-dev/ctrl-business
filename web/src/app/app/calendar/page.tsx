import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { CalendarDays, CalendarRange, Clock, Users } from "lucide-react";
import { CalendarScreen } from "@/components/calendar/calendar-screen";
import { GoogleCalendarBadge } from "@/components/calendar/google-calendar-badge";
import { formatBookedHours } from "@/lib/calendar-kpis";
import { getCalendarDashboard } from "@/server/calendar-dashboard";

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations("calendar");
  const locale = await getLocale();
  const { error } = await searchParams;
  const dashboard = await getCalendarDashboard();

  const kpis = [
    {
      key: "today" as const,
      icon: CalendarDays,
      value: formatCount(dashboard.kpis.today, locale),
      delta: dashboard.kpis.todayDelta,
      showDelta: dashboard.kpis.today > 0 || dashboard.kpis.todayDelta !== 0,
    },
    {
      key: "week" as const,
      icon: CalendarRange,
      value: formatCount(dashboard.kpis.week, locale),
      delta: dashboard.kpis.weekDelta,
      showDelta: dashboard.kpis.week > 0 || dashboard.kpis.weekDelta !== 0,
    },
    {
      key: "meetings" as const,
      icon: Users,
      value: formatCount(dashboard.kpis.meetings, locale),
      delta: dashboard.kpis.meetingsDelta,
      showDelta: dashboard.kpis.meetings > 0 || dashboard.kpis.meetingsDelta !== 0,
    },
    {
      key: "hours" as const,
      icon: Clock,
      value: formatBookedHours(dashboard.kpis.hours),
      delta: dashboard.kpis.hoursDelta,
      showDelta: dashboard.kpis.hours > 0 || dashboard.kpis.hoursDelta !== 0,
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
            src="/calendar/hero-cutout.webp"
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
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <GoogleCalendarBadge className="size-6" />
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
              src="/calendar/hero-cutout.webp"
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

      {error === "oauth" && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {t("oauthError")}
        </p>
      )}
      {dashboard.connected && dashboard.connectionError && (
        <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
          {t("connectionError")}
        </p>
      )}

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

      <CalendarScreen
        events={dashboard.events}
        leads={dashboard.leads}
        locale={locale}
        todayIso={dashboard.todayIso}
        connected={dashboard.connected}
        configured={dashboard.configured}
      />
      {!dashboard.configured && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          {t("notConfigured")}
        </p>
      )}
    </div>
  );
}
