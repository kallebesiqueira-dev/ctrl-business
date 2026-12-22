import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { getAccountOverview } from "@/server/privacy";
import { cn } from "@/lib/utils";

const PLAN_KEYS = ["free", "pro", "premium"] as const;
const FEATURE_COUNT = { free: 5, pro: 7, premium: 7 } as const;

/*
  Plan comparison. Payments are not integrated yet (no provider
  configured): upgrades go through verified CTRL Agency sales contact
  — no fake checkout flows (spec §26).
*/
export default async function PlanPage() {
  const t = await getTranslations("landing.pricing");
  const ts = await getTranslations("settings.plan");
  const tc = await getTranslations("common");
  const overview = await getAccountOverview();
  const currentCode = overview.subscription?.planCode ?? "free";

  return (
    <div className="space-y-4">
      <Link
        href="/app/settings"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        {ts("back")}
      </Link>

      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">{t("title")}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        {PLAN_KEYS.map((plan) => {
          const isCurrent = plan === currentCode;
          return (
            <Card
              key={plan}
              className={cn(
                "relative flex h-full flex-col p-7",
                isCurrent && "outline-2 outline-brand-500"
              )}
            >
              {isCurrent && (
                <span className="gradient-brand absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] font-bold text-white">
                  {ts("current")}
                </span>
              )}
              <h3 className="text-lg font-bold text-ink">{t(`${plan}.name`)}</h3>
              <p className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-ink">{t(`${plan}.price`)}</span>
                <span className="text-sm text-ink-faint">
                  {plan === "free" ? t("free.duration") : tc("perMonth")}
                </span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {Array.from({ length: FEATURE_COUNT[plan] }, (_, f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-positive" />
                    <span className="text-ink-soft">{t(`${plan}.features.${f}`)}</span>
                  </li>
                ))}
              </ul>
              {!isCurrent && plan !== "free" && (
                <a
                  href={`mailto:vendite@ctrlagency.dev?subject=${encodeURIComponent(
                    `CTRL Business — Upgrade ${t(`${plan}.name`)}`
                  )}`}
                  className="ui-lift ui-sheen gradient-brand mt-7 inline-flex h-10 w-full items-center justify-center rounded-full border border-[#6d28d9] text-sm font-semibold text-white"
                >
                  {ts("contactSales")}
                </a>
              )}
            </Card>
          );
        })}
      </div>

      <p className="px-1 text-xs text-ink-faint">{ts("salesNote")}</p>
    </div>
  );
}
