import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Filter,
  Handshake,
  Mail,
  MessageCircle,
  Search,
  Send,
  Settings,
  Sparkles,
  Target,
  UserRoundSearch,
  Users,
  Zap,
} from "lucide-react";
import { getAuth } from "@/lib/auth";
import { getHomeDashboard } from "@/server/stats";

export default async function HomePage() {
  const session = (await getAuth().api.getSession({ headers: await headers() }))!;
  const t = await getTranslations("app");
  const firstName = session.user.name.split(" ")[0];
  const data = await getHomeDashboard();

  const quickActions = [
    { href: "/app/prospecting", icon: Search, label: t("quick.findClients") },
    { href: "/app/messages", icon: MessageCircle, label: t("quick.replyMessages") },
    { href: "/app/email-marketing", icon: Mail, label: t("quick.createCampaign") },
    { href: "/app/automations", icon: Zap, label: t("quick.automate") },
  ];

  const assistantActions = [
    { href: "/app/prospecting", icon: Search, label: t("assistant.searchSector") },
    { href: "/app/email-marketing", icon: Send, label: t("assistant.createCampaign") },
    { href: "/app/leads", icon: Users, label: t("assistant.qualifyLeads") },
    { href: "/app/automations", icon: Sparkles, label: t("assistant.suggestActions") },
  ];

  const journey = [
    { href: "/app/prospecting", icon: Target, label: t("journey.prospect"), tone: "purple" },
    { href: "/app/messages", icon: Users, label: t("journey.engage"), tone: "purple" },
    { href: "/app/leads", icon: Filter, label: t("journey.qualify"), tone: "purple" },
    { href: "/app/calendar", icon: CalendarCheck, label: t("journey.meet"), tone: "purple" },
    { href: "/app/results", icon: Handshake, label: t("journey.close"), tone: "green" },
  ] as const;

  const extraQualified = Math.max(0, data.leadsQualified - Math.min(3, data.qualifiedLeads.length));

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[28px] bg-[#f7f4ff] shadow-[0_12px_32px_-22px_rgb(76_29_149_/_0.35)]">
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          <Image
            src="/home/hero-lake.webp"
            alt=""
            fill
            priority
            className="object-cover object-[78%_center]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#f8f5ff] via-[#f8f5ff]/88 via-40% to-transparent" />
        </div>

        <div className="relative grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:p-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand-700">
              👋 {t("welcome", { name: firstName })}
            </p>
            <h1 className="mt-2 max-w-xl text-[1.85rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink xl:text-[2.15rem]">
              CTRL Business
              <br />
              {t("heroLead")}{" "}
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                {t("heroHighlight")}
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
              {t("heroSubtitle")}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
              {quickActions.map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex min-h-[108px] flex-col rounded-2xl border border-white/80 bg-white/92 p-3.5 shadow-[0_10px_22px_-16px_rgb(76_29_149_/_0.4)] backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-200"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <Icon className="size-4" />
                  </span>
                  <span className="mt-auto flex items-end justify-between gap-2 pt-3 text-[12.5px] font-semibold leading-tight text-ink">
                    {label}
                    <ArrowRight className="size-3.5 shrink-0 text-ink-faint transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#5B21B6] p-4 text-white shadow-[0_18px_36px_-18px_rgb(91_33_182_/_0.85)]">
            <div className="flex items-start gap-3">
              <span className="flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_8px_18px_-10px_rgb(15_8_40_/_0.45)]">
                <Image
                  src="/home/robot-avatar.webp"
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 object-contain"
                />
              </span>
              <div>
                <p className="text-sm font-bold">{t("assistant.title")}</p>
                <p className="text-xs text-white/80">{t("assistant.subtitle")}</p>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {assistantActions.map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-[12px] font-semibold text-ink shadow-sm transition hover:bg-white"
                >
                  <Icon className="size-3.5 text-brand-600" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="rounded-[24px] bg-white p-5 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
        <h2 className="text-base font-bold text-ink">{t("journey.title")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("journey.subtitle")}</p>
        <ol className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">
          {journey.map(({ href, icon: Icon, label, tone }, index) => (
            <li key={href} className="relative flex flex-col items-center text-center">
              {index < journey.length - 1 && (
                <span
                  className={`absolute left-[58%] top-5 hidden h-[2px] w-[84%] md:block ${
                    index === journey.length - 2 ? "bg-emerald-300" : "bg-brand-200"
                  }`}
                  aria-hidden
                />
              )}
              <Link href={href} className="relative z-10 flex flex-col items-center gap-2">
                <span
                  className={`flex size-11 items-center justify-center rounded-full ${
                    tone === "green"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-brand-50 text-brand-600"
                  }`}
                >
                  <Icon className="size-5" />
                </span>
                <span className="max-w-[9rem] text-xs font-semibold leading-tight text-ink">
                  {label}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <article className="relative min-h-[168px] overflow-hidden rounded-[22px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          <div className="relative z-10 max-w-[62%]">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <Building2 className="size-4 text-brand-600" />
              {t("cards.company")}
            </div>
            <h3 className="mt-3 text-lg font-bold text-ink">{data.organizationName}</h3>
            <p className="mt-1 text-sm text-ink-soft">
              {data.organizationCountry || t("cards.companyFallback")}
            </p>
            <Link
              href="/app/settings"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
            >
              <Settings className="size-3.5" />
              {t("cards.customize")}
            </Link>
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[42%]">
            <Image src="/home/company-building.webp" alt="" fill className="object-cover object-center" sizes="180px" />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/30 to-transparent" />
          </div>
        </article>

        <article className="rounded-[22px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <Send className="size-4 text-brand-600" />
            {t("cards.activeCampaign")}
          </div>
          {data.activeCampaign ? (
            <>
              <h3 className="mt-3 truncate text-lg font-bold text-ink">{data.activeCampaign.name}</h3>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-emerald-600">
                <span className="size-2 rounded-full bg-emerald-500" />
                {t(`cards.campaignStatus.${data.activeCampaign.status}`)}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7]"
                    style={{ width: `${data.campaignProgress}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-ink">{data.campaignProgress}%</span>
              </div>
            </>
          ) : (
            <>
              <h3 className="mt-3 text-lg font-bold text-ink">{t("cards.noCampaign")}</h3>
              <p className="mt-1 text-sm text-ink-soft">{t("cards.noCampaignHint")}</p>
              <Link href="/app/email-marketing" className="mt-4 inline-flex text-xs font-semibold text-brand-700">
                {t("quick.createCampaign")} →
              </Link>
            </>
          )}
        </article>

        <article className="rounded-[22px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <UserRoundSearch className="size-4 text-brand-600" />
            {t("cards.qualifiedLeads")}
          </div>
          <div className="mt-3 flex items-end gap-2">
            <p className="text-3xl font-extrabold text-ink">{data.leadsQualified}</p>
            {data.leadsQualified > 0 && (
              <span className="mb-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
                {data.qualifiedDelta >= 0 ? "↑" : "↓"} {Math.abs(data.qualifiedDelta)}%
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-ink-soft">{t("cards.readyToContact")}</p>
          {data.qualifiedLeads.length > 0 ? (
            <div className="mt-4 flex items-center">
              {data.qualifiedLeads.slice(0, 3).map((lead, index) => (
                <span
                  key={lead.id}
                  className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-brand-100 text-[10px] font-bold text-brand-700"
                  style={{ marginLeft: index === 0 ? 0 : -8 }}
                  title={lead.companyName}
                >
                  {lead.companyName.slice(0, 1).toUpperCase()}
                </span>
              ))}
              {extraQualified > 0 && (
                <span className="-ml-2 flex size-8 items-center justify-center rounded-full border-2 border-white bg-[#f1edfa] text-[10px] font-bold text-ink-soft">
                  +{extraQualified}
                </span>
              )}
            </div>
          ) : (
            <p className="mt-4 text-xs text-ink-faint">{t("cards.noQualified")}</p>
          )}
        </article>

        <article className="rounded-[22px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <Sparkles className="size-4 text-brand-600" />
            {t("cards.weeklyResults")}
          </div>
          <p className="mt-3 text-3xl font-extrabold text-emerald-600">
            {data.weeklyDeals > 0 ? `+${data.weeklyDeals}` : "0"}{" "}
            <span className="text-lg font-bold">{t("cards.deals")}</span>
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {data.weeklyDeals > 0 ? t("cards.inProgress") : t("cards.noDeals")}
          </p>
          <Link href="/app/results" className="mt-4 inline-flex text-xs font-semibold text-brand-700">
            {t("cards.viewResults")} →
          </Link>
        </article>
      </section>
    </div>
  );
}
