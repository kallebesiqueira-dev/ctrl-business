"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import {
  createCampaign,
  suggestCampaignCopy,
  updateCampaign,
} from "@/server/campaigns/actions";

export type CampaignDraft = {
  id: string;
  name: string;
  subject: string | null;
  body: string | null;
  segmentId: string | null;
};

export function CampaignComposer({
  segments,
  campaign,
  initialSegmentId,
  onClose,
}: {
  segments: Array<{ id: string; name: string }>;
  campaign?: CampaignDraft | null;
  initialSegmentId?: string;
  onClose: () => void;
}) {
  const t = useTranslations("campaigns");
  const tc = useTranslations("common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(campaign?.name ?? "");
  const [subject, setSubject] = useState(campaign?.subject ?? "");
  const [body, setBody] = useState(campaign?.body ?? "");
  const [segmentId, setSegmentId] = useState(campaign?.segmentId ?? initialSegmentId ?? "");
  const [preview, setPreview] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = { name, subject, body, segmentId };
      if (campaign) await updateCampaign(campaign.id, payload);
      else await createCampaign(payload);
      onClose();
      router.refresh();
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoading(false);
    }
  }

  async function onSuggest() {
    setSuggesting(true);
    setError(null);
    const audience = segments.find((segment) => segment.id === segmentId)?.name ?? "";
    const res = await suggestCampaignCopy({ name, audience });
    setSuggesting(false);
    if (res.ok) {
      setSubject(res.subject);
      setBody(res.body);
    } else {
      setError(t(`errors.${res.error}`));
    }
  }

  if (segments.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17141f]/40 p-4">
        <div className="w-full max-w-md rounded-[24px] bg-white p-5">
          <p className="text-sm text-ink-soft">{t("noSegments")}</p>
          <Button className="mt-4" variant="secondary" onClick={onClose}>
            {t("cancel")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#17141f]/40 p-3 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-24px_rgb(76_29_149_/_0.55)]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink">
            {campaign ? t("editCampaign") : t("newCampaign")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-ink-faint hover:text-ink"
            aria-label={t("cancel")}
          >
            <X className="size-4" />
          </button>
        </div>

        {preview ? (
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
              {t("preview")}
            </p>
            <div className="rounded-2xl border border-brand-100 bg-[#faf8ff] p-4">
              <p className="text-sm font-bold text-ink">{subject || "—"}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm text-ink-soft">{body || "—"}</p>
            </div>
            <Button type="button" variant="secondary" onClick={() => setPreview(false)}>
              {t("backToEditor")}
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="c-name">{t("name")}</Label>
              <Input
                id="c-name"
                name="name"
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="c-segment">{t("segment")}</Label>
              <select
                id="c-segment"
                name="segmentId"
                required
                value={segmentId}
                onChange={(e) => setSegmentId(e.target.value)}
                className="h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
              >
                <option value="">{t("selectSegment")}</option>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="c-subject">{t("subject")}</Label>
              <Input
                id="c-subject"
                name="subject"
                required
                maxLength={200}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="c-body">{t("body")}</Label>
              <textarea
                id="c-body"
                name="body"
                required
                rows={6}
                maxLength={20000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-xl border border-brand-100 bg-card p-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
              />
              <p className="mt-1 text-xs text-ink-faint">{t("bodyHint", { token: "{{azienda}}" })}</p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-600 sm:col-span-2">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" disabled={loading}>
                {loading ? tc("loading") : campaign ? t("save") : t("create")}
              </Button>
              <Button type="button" variant="secondary" disabled={suggesting} onClick={onSuggest}>
                <Sparkles className="size-4" />
                {suggesting ? t("suggesting") : t("suggest")}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setPreview(true)}>
                {t("preview")}
              </Button>
              <Button type="button" variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
