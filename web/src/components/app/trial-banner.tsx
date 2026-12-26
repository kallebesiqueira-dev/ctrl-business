import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Lock } from "lucide-react";

/*
  Upgrade proposal shown on every dashboard page once the trial has
  expired (spec §6). Data stays visible; premium actions are blocked
  server-side — this banner explains why and where to upgrade.
*/
export async function TrialBanner() {
  const t = await getTranslations("app.trial");

  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 rounded-[18px] border border-amber-200 bg-amber-50 px-5 py-3.5 lg:mb-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
        <Lock className="size-4" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-amber-800">{t("expiredTitle")}</p>
        <p className="text-xs text-amber-700">{t("expiredText")}</p>
      </div>
      <Link
        href="/app/settings/plan"
        className="gradient-brand ui-lift shrink-0 rounded-full px-5 py-2 text-xs font-semibold text-white"
      >
        {t("upgrade")}
      </Link>
    </div>
  );
}
