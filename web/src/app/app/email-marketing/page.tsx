import { getTranslations, getFormatter } from "next-intl/server";
import { Card } from "@/components/ui/card";
import { NewCampaignForm } from "@/components/campaigns/new-campaign-form";
import { SendCampaignButton } from "@/components/campaigns/send-button";
import { listCampaigns } from "@/server/campaigns/actions";
import { listSegmentsWithCounts } from "@/server/segments";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-surface text-ink-soft",
  scheduled: "bg-brand-50 text-brand-700",
  sending: "bg-brand-50 text-brand-700",
  sent: "bg-positive-soft text-positive",
  paused: "bg-amber-50 text-amber-700",
  canceled: "bg-surface text-ink-faint",
};

export default async function EmailMarketingPage() {
  const t = await getTranslations("campaigns");
  const format = await getFormatter();
  const [campaigns, segments] = await Promise.all([
    listCampaigns(),
    listSegmentsWithCounts(),
  ]);

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          {t("title").split(" ").slice(0, 2).join(" ")}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(2).join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="flex justify-end">
        <NewCampaignForm segments={segments.map((s) => ({ id: s.id, name: s.name }))} />
      </div>

      <Card className="p-0">
        {campaigns.length === 0 ? (
          <p className="p-8 text-sm text-ink-faint">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-brand-100/40">
            {campaigns.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{c.name}</p>
                  <p className="truncate text-xs text-ink-faint">
                    {c.subject}
                    {c.segmentName && <> · {c.segmentName}</>}
                    {c.sentAt && (
                      <>
                        {" · "}
                        {format.dateTime(c.sentAt, {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </>
                    )}
                  </p>
                  {c.status === "sent" && (
                    <p className="mt-1 text-xs text-ink-soft">
                      {t("recipients", { sent: c.sentCount, failed: c.failedCount })}
                    </p>
                  )}
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    STATUS_STYLE[c.status] ?? "bg-surface text-ink-soft"
                  )}
                >
                  {t(`status.${c.status}`)}
                </span>
                {c.status === "draft" && <SendCampaignButton campaignId={c.id} />}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
