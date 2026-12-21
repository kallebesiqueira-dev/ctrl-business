import Link from "next/link";
import { getTranslations, getFormatter } from "next-intl/server";
import { Download, ShieldCheck, User, CreditCard, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/language-switcher";
import { DeleteAccountSection } from "@/components/settings/delete-account";
import { getAccountOverview } from "@/server/privacy";

export default async function SettingsPage() {
  const t = await getTranslations("settings");
  const format = await getFormatter();
  const overview = await getAccountOverview();

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          <span className="gradient-brand-text">{t("title")}</span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Account */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-soft">
            <User className="size-4" />
            {t("account.title")}
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-ink-faint">{t("account.name")}</dt>
              <dd className="font-medium text-ink">{overview.user?.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink-faint">{t("account.email")}</dt>
              <dd className="font-medium text-ink">{overview.user?.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink-faint">
                {t("account.organization")}
              </dt>
              <dd className="font-medium text-ink">
                {overview.organization?.name}{" "}
                <span className="text-xs text-ink-faint">({overview.role})</span>
              </dd>
            </div>
            {overview.user?.createdAt && (
              <div>
                <dt className="text-xs font-semibold text-ink-faint">
                  {t("account.memberSince")}
                </dt>
                <dd className="font-medium text-ink">
                  {format.dateTime(overview.user.createdAt, { dateStyle: "long" })}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        {/* Plan */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-soft">
            <CreditCard className="size-4" />
            {t("plan.title")}
          </h2>
          {overview.subscription ? (
            <div className="space-y-3">
              <div className="gradient-brand flex items-center justify-between rounded-xl px-5 py-4 text-white">
                <div>
                  <p className="text-lg font-bold">{overview.subscription.planName}</p>
                  <p className="text-xs text-white/80">
                    {t(`plan.status.${overview.subscription.status}`)}
                    {overview.subscription.status === "trialing" &&
                      overview.subscription.trialEndsAt && (
                        <>
                          {" · "}
                          {t("plan.trialEnds", {
                            date: format.dateTime(overview.subscription.trialEndsAt, {
                              dateStyle: "medium",
                            }),
                          })}
                        </>
                      )}
                  </p>
                </div>
                <p className="text-2xl font-bold">
                  {(overview.subscription.priceMonthlyCents / 100).toLocaleString("it-IT", {
                    style: "currency",
                    currency: "EUR",
                    minimumFractionDigits: 0,
                  })}
                  <span className="text-xs font-normal text-white/80">/m</span>
                </p>
              </div>
              <p className="text-sm text-ink-soft">
                {t("plan.credits", {
                  balance: overview.credits,
                  monthly: overview.subscription.monthlyAiCredits,
                })}
              </p>
              <Link
                href="/app/settings/plan"
                className="inline-block rounded-full bg-brand-50 px-5 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
              >
                {t("plan.compare")}
              </Link>
            </div>
          ) : (
            <p className="text-sm text-ink-faint">—</p>
          )}
        </Card>

        {/* Language */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-soft">
            <Globe className="size-4" />
            {t("language.title")}
          </h2>
          <p className="mb-3 text-sm text-ink-soft">{t("language.text")}</p>
          <LanguageSwitcher />
        </Card>

        {/* Privacy Center */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-soft">
            <ShieldCheck className="size-4" />
            {t("privacy.title")}
          </h2>
          <p className="mb-4 text-sm text-ink-soft">{t("privacy.text")}</p>
          <div className="space-y-3">
            <a
              href="/api/privacy/export"
              className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-5 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
            >
              <Download className="size-4" />
              {t("privacy.export")}
            </a>
            <p className="text-xs text-ink-faint">{t("privacy.exportHint")}</p>
            <div className="border-t border-brand-100/60 pt-4">
              <DeleteAccountSection />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
