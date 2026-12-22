import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import {
  Building2,
  Search,
  Send,
  Settings,
  Sparkles,
  UserRoundSearch,
  Users,
} from "lucide-react";
import { getAuth } from "@/lib/auth";
import { JourneyWire } from "@/components/app/journey-wire";
import { getHomeDashboard } from "@/server/stats";

function companyInitials(name: string) {
  const parts = name
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return "CB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default async function HomePage() {
  const session = (await getAuth().api.getSession({ headers: await headers() }))!;
  const t = await getTranslations("app");
  const firstName = session.user.name.split(" ")[0];
  const data = await getHomeDashboard();

  const assistantActions = [
    { href: "/app/prospecting", icon: Search, label: t("assistant.searchSector") },
    { href: "/app/email-marketing", icon: Send, label: t("assistant.createCampaign") },
    { href: "/app/leads", icon: Users, label: t("assistant.qualifyLeads") },
    { href: "/app/automations", icon: Sparkles, label: t("assistant.suggestActions") },
  ];

  const journey = [
    { key: "prospect" as const, href: "/app/prospecting", label: t("journey.prospect"), tone: "purple" as const },
    { key: "engage" as const, href: "/app/messages", label: t("journey.engage"), tone: "purple" as const },
    { key: "qualify" as const, href: "/app/leads", label: t("journey.qualify"), tone: "purple" as const },
    { key: "meet" as const, href: "/app/calendar", label: t("journey.meet"), tone: "purple" as const },
    { key: "close" as const, href: "/app/results", label: t("journey.close"), tone: "green" as const },
  ];

  const extraQualified = Math.max(0, data.leadsQualified - Math.min(3, data.qualifiedLeads.length));
  const companyLocation = data.organizationCountry || t("cards.companyLocationFallback");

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
          <div className="absolute inset-0 bg-gradient-to-r from-[#f8f5ff] via-[#f8f5ff]/82 via-40% to-transparent" />
        </div>

        <div className="relative grid items-center gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:p-8">
          <div className="min-w-0 py-2 lg:py-6">
            <p className="text-sm font-semibold text-brand-700">
              👋 {t("welcome", { name: firstName })}
            </p>
            <h1 className="mt-3 max-w-xl text-[2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink xl:text-[2.35rem]">
              CTRL Business
              <br />
              {t("heroLead")}{" "}
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] bg-clip-text text-transparent">
                {t("heroHighlight")}
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft">
              {t("heroSubtitle")}
            </p>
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
        <JourneyWire steps={journey} />
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <article className="home-stat-card">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                <Building2 className="size-3.5 text-brand-600" />
                {t("cards.company")}
              </div>
              <h3 className="mt-3 truncate text-[1.15rem] font-bold tracking-tight text-ink">
                {data.organizationName}
              </h3>
              <p className="mt-1 text-sm text-ink-soft">{companyLocation}</p>
            </div>
            <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#fff,transparent_42%),linear-gradient(145deg,#f4eeff,#e4d9ff)] shadow-[inset_0_0_0_1px_rgb(124_58_237_/_0.16)]">
              <span className="absolute inset-1 rounded-full border border-dashed border-brand-300/70" />
              <span className="relative text-sm font-extrabold tracking-wide text-brand-700">
                {companyInitials(data.organizationName)}
              </span>
            </span>
          </div>
          <Link
            href="/app/settings"
            className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-[0_6px_14px_-12px_rgb(76_29_149_/_0.6)]"
          >
            <Settings className="size-3.5" />
            {t("cards.customize")}
          </Link>
        </article>

        <article className="home-stat-card">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
            <Send className="size-3.5 text-brand-600" />
            {t("cards.activeCampaign")}
          </div>
          {data.activeCampaign ? (
            <>
              <h3 className="mt-3 truncate text-[1.15rem] font-bold tracking-tight text-ink">
                {data.activeCampaign.name}
              </h3>
              <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {t(`cards.campaignStatus.${data.activeCampaign.status}`)}
              </p>
              <div className="mt-auto flex items-center gap-3 pt-4">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#f1edfa] shadow-[inset_0_1px_2px_rgb(76_29_149_/_0.08)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#8B5CF6] to-[#C4B5FD]"
                    style={{ width: `${data.campaignProgress}%` }}
                  />
                </div>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                  {data.campaignProgress}%
                </span>
              </div>
            </>
          ) : (
            <>
              <h3 className="mt-3 text-[1.15rem] font-bold text-ink">{t("cards.noCampaign")}</h3>
              <p className="mt-1 text-sm text-ink-soft">{t("cards.noCampaignHint")}</p>
              <Link href="/app/email-marketing" className="mt-auto inline-flex pt-4 text-xs font-semibold text-brand-700">
                {t("quick.createCampaign")} →
              </Link>
            </>
          )}
        </article>

        <article className="home-stat-card">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
            <UserRoundSearch className="size-3.5 text-brand-600" />
            {t("cards.qualifiedLeads")}
          </div>
          <div className="mt-3 flex items-end gap-2">
            <p className="text-[2rem] font-extrabold leading-none tracking-tight text-ink">
              {data.leadsQualified}
            </p>
            {data.leadsQualified > 0 && (
              <span className="mb-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
                {data.qualifiedDelta >= 0 ? "↑" : "↓"} {Math.abs(data.qualifiedDelta)}%
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-soft">{t("cards.readyToContact")}</p>
          {data.qualifiedLeads.length > 0 ? (
            <div className="mt-auto flex items-center pt-4">
              {data.qualifiedLeads.slice(0, 3).map((lead, index) => (
                <span
                  key={lead.id}
                  className={`flex size-8 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold shadow-sm ${
                    index === 0
                      ? "bg-brand-100 text-brand-700"
                      : index === 1
                        ? "bg-violet-100 text-violet-700"
                        : "bg-fuchsia-100 text-fuchsia-700"
                  }`}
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
            <p className="mt-auto pt-4 text-xs text-ink-faint">{t("cards.noQualified")}</p>
          )}
        </article>

        <article className="home-stat-card">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
            <Sparkles className="size-3.5 text-emerald-600" />
            {t("cards.weeklyResults")}
          </div>
          <p className="mt-3 text-[2rem] font-extrabold leading-none tracking-tight text-emerald-600">
            {data.weeklyDeals > 0 ? `+${data.weeklyDeals}` : "0"}
          </p>
          <p className="mt-1 text-sm font-semibold text-emerald-700">{t("cards.deals")}</p>
          <svg viewBox="0 0 120 28" className="mt-3 h-7 w-full text-emerald-500" aria-hidden>
            <path
              d="M2 22 C 18 20, 24 10, 38 12 S 58 24, 72 14 S 96 4, 118 8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="mt-auto flex items-center justify-between pt-2">
            <p className="text-sm text-ink-soft">
              {data.weeklyDeals > 0 ? t("cards.inProgress") : t("cards.noDeals")}
            </p>
            <Link href="/app/results" className="text-xs font-semibold text-brand-700">
              {t("cards.viewResults")} →
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
