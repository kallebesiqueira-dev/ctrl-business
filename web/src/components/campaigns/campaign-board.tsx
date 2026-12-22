"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Mail, MoreHorizontal, Plus, Sparkles } from "lucide-react";
import {
  CampaignComposer,
  type CampaignDraft,
} from "@/components/campaigns/new-campaign-form";
import { SendCampaignButton } from "@/components/campaigns/send-button";
import {
  deleteCampaign,
  duplicateCampaign,
} from "@/server/campaigns/actions";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-surface text-ink-soft",
  scheduled: "bg-brand-50 text-brand-700",
  sending: "bg-brand-50 text-brand-700",
  sent: "bg-positive-soft text-positive",
  paused: "bg-amber-50 text-amber-700",
  canceled: "bg-surface text-ink-faint",
};

export type CampaignRow = {
  id: string;
  name: string;
  subject: string | null;
  body: string | null;
  status: string;
  segmentId: string | null;
  segmentName: string | null;
  recipients: number;
  openRate: number;
  clickRate: number;
};

export function CampaignBoard({
  campaigns,
  segments,
  initialSegmentId,
}: {
  campaigns: CampaignRow[];
  segments: Array<{ id: string; name: string }>;
  initialSegmentId?: string;
}) {
  const t = useTranslations("campaigns");
  const router = useRouter();
  const [composer, setComposer] = useState<CampaignDraft | null | "new">(
    initialSegmentId ? "new" : null
  );
  const [menuId, setMenuId] = useState<string | null>(null);
  const [preview, setPreview] = useState<CampaignRow | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      router.refresh();
    } finally {
      setBusy(false);
      setMenuId(null);
    }
  }

  return (
    <>
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
        <section className="flex h-full flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Mail className="size-4 text-brand-600" />
              {t("myCampaigns")}
            </h2>
            <button
              type="button"
              onClick={() => setComposer("new")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 text-xs font-semibold text-white"
            >
              {t("newCampaign")}
              <Plus className="size-3.5" />
            </button>
          </div>

          {campaigns.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("empty")}</p>
          ) : (
            <>
            <ul className="space-y-3 md:hidden">
              {campaigns.map((campaign) => (
                <li key={campaign.id} className="rounded-2xl border border-brand-100/80 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{campaign.name}</p>
                      <p className="truncate text-xs text-ink-faint">
                        {campaign.subject || campaign.segmentName || "—"}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        STATUS_STYLE[campaign.status] ?? "bg-surface text-ink-soft"
                      )}
                    >
                      {t(`status.${campaign.status}` as "status.draft")}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-ink-soft">
                    {t("colRecipients")}: {campaign.recipients} · {t("colOpens")}: {campaign.openRate}% · {t("colClicks")}: {campaign.clickRate}%
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700"
                      onClick={() => setPreview(campaign)}
                    >
                      {t("preview")}
                    </button>
                    {campaign.status === "draft" && (
                      <button
                        type="button"
                        className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700"
                        onClick={() =>
                          setComposer({
                            id: campaign.id,
                            name: campaign.name,
                            subject: campaign.subject,
                            body: campaign.body,
                            segmentId: campaign.segmentId,
                          })
                        }
                      >
                        {t("edit")}
                      </button>
                    )}
                    {campaign.status === "draft" && <SendCampaignButton campaignId={campaign.id} />}
                    <button
                      type="button"
                      disabled={busy}
                      className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700"
                      onClick={() => run(() => duplicateCampaign(campaign.id))}
                    >
                      {t("duplicate")}
                    </button>
                    {campaign.status !== "sending" && (
                      <button
                        type="button"
                        disabled={busy}
                        className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-600"
                        onClick={() => run(() => deleteCampaign(campaign.id))}
                      >
                        {t("delete")}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-brand-100/60 text-left text-[11px] uppercase tracking-wide text-ink-faint">
                    <th className="px-2 py-2 font-semibold">{t("colCampaign")}</th>
                    <th className="px-2 py-2 font-semibold">{t("colRecipients")}</th>
                    <th className="px-2 py-2 font-semibold">{t("colOpens")}</th>
                    <th className="px-2 py-2 font-semibold">{t("colClicks")}</th>
                    <th className="px-2 py-2 font-semibold">{t("colStatus")}</th>
                    <th className="px-2 py-2 font-semibold" />
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="border-b border-brand-100/40 last:border-0">
                      <td className="px-2 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                            <Mail className="size-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink">
                              {campaign.name}
                            </span>
                            <span className="block truncate text-xs text-ink-faint">
                              {campaign.subject || campaign.segmentName || "—"}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-3 text-ink-soft">{campaign.recipients}</td>
                      <td className="px-2 py-3 text-ink-soft">{campaign.openRate}%</td>
                      <td className="px-2 py-3 text-ink-soft">{campaign.clickRate}%</td>
                      <td className="px-2 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                            STATUS_STYLE[campaign.status] ?? "bg-surface text-ink-soft"
                          )}
                        >
                          {t(`status.${campaign.status}` as "status.draft")}
                        </span>
                      </td>
                      <td className="relative px-2 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setMenuId(menuId === campaign.id ? null : campaign.id)}
                          className="rounded-full p-1.5 text-ink-faint hover:bg-surface hover:text-ink"
                          aria-label={t("actions")}
                        >
                          <MoreHorizontal className="size-4" />
                        </button>
                        {menuId === campaign.id && (
                          <div className="absolute right-2 z-20 mt-1 w-40 rounded-2xl border border-brand-100 bg-white py-1 text-left shadow-[0_16px_32px_-18px_rgb(76_29_149_/_0.45)]">
                            <button
                              type="button"
                              className="block w-full px-3 py-2 text-left text-xs font-semibold text-ink hover:bg-brand-50"
                              onClick={() => {
                                setPreview(campaign);
                                setMenuId(null);
                              }}
                            >
                              {t("preview")}
                            </button>
                            {campaign.status === "draft" && (
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-xs font-semibold text-ink hover:bg-brand-50"
                                onClick={() => {
                                  setComposer({
                                    id: campaign.id,
                                    name: campaign.name,
                                    subject: campaign.subject,
                                    body: campaign.body,
                                    segmentId: campaign.segmentId,
                                  });
                                  setMenuId(null);
                                }}
                              >
                                {t("edit")}
                              </button>
                            )}
                            {campaign.status === "draft" && (
                              <div className="px-2 py-1">
                                <SendCampaignButton campaignId={campaign.id} />
                              </div>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              className="block w-full px-3 py-2 text-left text-xs font-semibold text-ink hover:bg-brand-50"
                              onClick={() => run(() => duplicateCampaign(campaign.id))}
                            >
                              {t("duplicate")}
                            </button>
                            {campaign.status !== "sending" && (
                              <button
                                type="button"
                                disabled={busy}
                                className="block w-full px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                                onClick={() => run(() => deleteCampaign(campaign.id))}
                              >
                                {t("delete")}
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </section>

        <section className="flex h-full flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
            <Sparkles className="size-4 text-brand-600" />
            {t("createYours")}
          </h2>
          <div className="mt-4 grid flex-1 gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="rounded-2xl border border-brand-100 bg-[#f7f3ff] p-3">
              <div className="h-20 rounded-xl bg-gradient-to-br from-[#ddd6fe] to-[#c4b5fd]" />
              <div className="mt-3 space-y-1.5">
                <div className="h-2 rounded-full bg-white/80" />
                <div className="h-2 w-4/5 rounded-full bg-white/70" />
                <div className="h-2 w-3/5 rounded-full bg-white/60" />
              </div>
              <div className="mt-3 h-7 rounded-full bg-brand-600" />
            </div>
            <ul className="space-y-2 text-xs font-semibold text-ink">
              {(
                [
                  "templates",
                  "editor",
                  "personalization",
                  "abTest",
                  "scheduling",
                ] as const
              ).map((key) => (
                <li key={key} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-brand-500" />
                  {t(`features.${key}`)}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setComposer("new")}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 text-center text-sm font-semibold text-white"
          >
            {t("createNew")} →
          </button>
        </section>
      </div>

      {composer && (
        <CampaignComposer
          segments={segments}
          campaign={composer === "new" ? null : composer}
          initialSegmentId={composer === "new" ? initialSegmentId : undefined}
          onClose={() => setComposer(null)}
        />
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17141f]/40 p-4">
          <div className="w-full max-w-lg rounded-[24px] bg-white p-5">
            <h3 className="text-sm font-bold text-ink">{preview.name}</h3>
            <p className="mt-2 text-sm font-semibold text-ink">{preview.subject}</p>
            <p className="mt-3 whitespace-pre-wrap text-sm text-ink-soft">{preview.body}</p>
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="mt-4 rounded-full bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
