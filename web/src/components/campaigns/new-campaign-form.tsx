"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createCampaign } from "@/server/campaigns/actions";

export function NewCampaignForm({
  segments,
}: {
  segments: Array<{ id: string; name: string }>;
}) {
  const t = useTranslations("campaigns");
  const tc = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      await createCampaign({
        name: String(form.get("name") ?? ""),
        subject: String(form.get("subject") ?? ""),
        body: String(form.get("body") ?? ""),
        segmentId: String(form.get("segmentId") ?? ""),
      });
      setOpen(false);
      router.refresh();
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoading(false);
    }
  }

  if (segments.length === 0) {
    return <p className="text-sm text-ink-faint">{t("noSegments")}</p>;
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t("newCampaign")}
      </Button>
    );
  }

  return (
    <Card className="w-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t("newCampaign")}</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-ink-faint hover:text-ink"
          aria-label={t("cancel")}
        >
          <X className="size-4" />
        </button>
      </div>
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-name">{t("name")}</Label>
          <Input id="c-name" name="name" required maxLength={150} />
        </div>
        <div>
          <Label htmlFor="c-segment">{t("segment")}</Label>
          <select
            id="c-segment"
            name="segmentId"
            required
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
          <Input id="c-subject" name="subject" required maxLength={200} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="c-body">{t("body")}</Label>
          <textarea
            id="c-body"
            name="body"
            required
            rows={6}
            maxLength={20000}
            className="w-full rounded-xl border border-brand-100 bg-card p-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          />
          <p className="mt-1 text-xs text-ink-faint">{t("bodyHint")}</p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2">
            {error}
          </p>
        )}
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={loading}>
            {loading ? tc("loading") : t("create")}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            {t("cancel")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
