"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createTutorial } from "@/server/support";

export function TutorialAdminForm() {
  const t = useTranslations("help.admin");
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
      await createTutorial({
        title: String(form.get("title") ?? ""),
        description: String(form.get("description") ?? "") || undefined,
        category: String(form.get("category") ?? ""),
        videoUrl: String(form.get("videoUrl") ?? "") || undefined,
        content: String(form.get("content") ?? "") || undefined,
        locale: (String(form.get("locale")) === "en" ? "en" : "it") as "it" | "en",
        sortOrder: Number(form.get("sortOrder") ?? 0),
        isPublished: Boolean(form.get("isPublished")),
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
        {t("newTutorial")}
      </Button>
    );
  }

  return (
    <Card className="w-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t("newTutorial")}</h3>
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
          <Label htmlFor="tut-title">{t("titleField")}</Label>
          <Input id="tut-title" name="title" required maxLength={200} />
        </div>
        <div>
          <Label htmlFor="tut-category">{t("category")}</Label>
          <Input id="tut-category" name="category" required maxLength={100} />
        </div>
        <div>
          <Label htmlFor="tut-video">{t("videoUrl")}</Label>
          <Input id="tut-video" name="videoUrl" type="url" placeholder="https://youtube.com/watch?v=…" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="tut-desc">{t("description")}</Label>
          <Input id="tut-desc" name="description" maxLength={1000} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="tut-content">{t("content")}</Label>
          <textarea
            id="tut-content"
            name="content"
            rows={4}
            maxLength={20000}
            className="w-full rounded-xl border border-brand-100 bg-card p-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          />
        </div>
        <div>
          <Label htmlFor="tut-locale">{t("locale")}</Label>
          <select
            id="tut-locale"
            name="locale"
            className="h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          >
            <option value="it">Italiano</option>
            <option value="en">English</option>
          </select>
        </div>
        <div>
          <Label htmlFor="tut-sort">{t("sortOrder")}</Label>
          <Input id="tut-sort" name="sortOrder" type="number" min={0} max={999} defaultValue={0} />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-soft sm:col-span-2">
          <input type="checkbox" name="isPublished" className="size-4 rounded accent-brand-600" />
          {t("publish")}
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
