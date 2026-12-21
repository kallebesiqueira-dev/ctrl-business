import { getTranslations, getLocale } from "next-intl/server";
import { Users, BadgeCheck, Trophy, Percent, Coins } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BarChart, DonutChart } from "@/components/results/charts";
import { getResultsData } from "@/server/analytics";
import { cn } from "@/lib/utils";

export default async function ResultsPage() {
  const t = await getTranslations("results");
  const locale = await getLocale();
  const data = await getResultsData();

  const kpis = [
    { key: "leadsTotal", value: data.kpi.leadsTotal, icon: Users, positive: false },
    { key: "leadsQualified", value: data.kpi.leadsQualified, icon: BadgeCheck, positive: true },
    { key: "customers", value: data.kpi.customers, icon: Trophy, positive: true },
    { key: "conversionRate", value: `${data.kpi.conversionRate}%`, icon: Percent, positive: true },
    { key: "creditsConsumed", value: data.kpi.creditsConsumed, icon: Coins, positive: false },
  ] as const;

  const monthLabels = data.monthlyLeads.map((m) =>
    new Intl.DateTimeFormat(locale, { month: "short" }).format(
      new Date(`${m.month}-01T00:00:00`)
    )
  );

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          {t("title").split(" ").slice(0, 3).join(" ")}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(3).join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {kpis.map(({ key, value, icon: Icon, positive }) => (
          <Card key={key} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {t(`kpi.${key}`)}
              </span>
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg",
                  positive
                    ? "bg-positive-soft text-positive"
                    : "bg-brand-50 text-brand-600"
                )}
              >
                <Icon className="size-4" strokeWidth={1.9} />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-ink">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("trend")}
          </h2>
          <BarChart
            data={data.monthlyLeads.map((m) => m.count)}
            labels={monthLabels}
          />
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("sources")}
          </h2>
          {data.sources.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("noData")}</p>
          ) : (
            <DonutChart
              segments={data.sources.map((s) => ({
                label: t.has(`sourceKind.${s.kind}`)
                  ? t(`sourceKind.${s.kind}`)
                  : s.kind,
                value: s.count,
              }))}
            />
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("campaigns")}
          </h2>
          {data.campaigns.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("noData")}</p>
          ) : (
            <ul className="space-y-2">
              {data.campaigns.map((c) => (
                <li
                  key={c.name}
                  className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">
                    {c.name}
                  </span>
                  <span className="text-xs text-positive">✓ {c.sent}</span>
                  {c.failed > 0 && (
                    <span className="text-xs text-red-500">✕ {c.failed}</span>
                  )}
                  {c.unsubscribed > 0 && (
                    <span className="text-xs text-ink-faint">⊘ {c.unsubscribed}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("agents")}
          </h2>
          {data.agents.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("noData")}</p>
          ) : (
            <ul className="space-y-2">
              {data.agents.map((a) => (
                <li
                  key={a.name}
                  className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">
                    {a.name}
                  </span>
                  <span className="text-xs text-ink-soft">
                    {t("executions", { count: a.executions })}
                  </span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                    {a.credits} cr
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
