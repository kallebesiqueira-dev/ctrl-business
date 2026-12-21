"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createSegment } from "@/server/segments";
import type { SegmentFilter } from "@/server/segment-filter";

const STATUSES = [
  "new",
  "to_verify",
  "qualified",
  "contacted",
  "interested",
  "negotiation",
  "customer",
  "not_interested",
] as const;

export function NewSegmentForm() {
  const t = useTranslations("segments");
  const tl = useTranslations("leads.status");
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

    const filter: SegmentFilter = {};
    const status = String(form.get("status") ?? "");
    if (status) filter.status = status as SegmentFilter["status"];
    const city = String(form.get("city") ?? "").trim();
    if (city) filter.city = city;
    const industry = String(form.get("industry") ?? "").trim();
    if (industry) filter.industry = industry;
    const website = String(form.get("website") ?? "");
    if (website === "yes") filter.hasWebsite = true;
    if (website === "no") filter.hasWebsite = false;
    if (form.get("hasEmail")) filter.hasEmail = true;
    const minScore = Number(form.get("minScore"));
    if (Number.isFinite(minScore) && minScore > 0) filter.minScore = minScore;

    try {
      await createSegment({
        name: String(form.get("name") ?? ""),
        description: String(form.get("description") ?? "") || undefined,
        filter,
      });
      setOpen(false);
      router.refresh();
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t("newSegment")}
      </Button>
    );
  }

  return (
    <Card className="w-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t("newSegment")}</h3>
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
        <div className="sm:col-span-2">
          <Label htmlFor="seg-name">{t("name")}</Label>
          <Input id="seg-name" name="name" required maxLength={120} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="seg-desc">{t("description")}</Label>
          <Input id="seg-desc" name="description" maxLength={500} />
        </div>
        <div>
          <Label htmlFor="seg-status">{t("filterStatus")}</Label>
          <select
            id="seg-status"
            name="status"
            className="h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          >
            <option value="">{t("anyStatus")}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {tl(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="seg-city">{t("filterCity")}</Label>
          <Input id="seg-city" name="city" maxLength={100} />
        </div>
        <div>
          <Label htmlFor="seg-industry">{t("filterIndustry")}</Label>
          <Input id="seg-industry" name="industry" maxLength={120} />
        </div>
        <div>
          <Label htmlFor="seg-minscore">{t("filterMinScore")}</Label>
          <Input id="seg-minscore" name="minScore" type="number" min={0} max={100} />
        </div>
        <div>
          <Label htmlFor="seg-website">Website</Label>
          <select
            id="seg-website"
            name="website"
            className="h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          >
            <option value="">{t("websiteAny")}</option>
            <option value="yes">{t("filterHasWebsite")}</option>
            <option value="no">{t("filterNoWebsite")}</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink-soft">
          <input type="checkbox" name="hasEmail" className="size-4 rounded accent-brand-600" />
          {t("filterHasEmail")}
        </label>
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
