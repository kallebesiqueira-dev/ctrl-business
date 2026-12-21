"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createLead } from "@/server/leads";

export function NewLeadForm() {
  const t = useTranslations("leads");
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
      await createLead({
        companyName: String(form.get("companyName") ?? ""),
        industry: String(form.get("industry") ?? "") || undefined,
        city: String(form.get("city") ?? "") || undefined,
        phone: String(form.get("phone") ?? "") || undefined,
        email: String(form.get("email") ?? "") || undefined,
        website: String(form.get("website") ?? "") || undefined,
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
        {t("newLead")}
      </Button>
    );
  }

  return (
    <Card className="w-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t("newLead")}</h3>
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
          <Label htmlFor="companyName">{t("company")}</Label>
          <Input id="companyName" name="companyName" required maxLength={200} />
        </div>
        <div>
          <Label htmlFor="industry">{t("details")}</Label>
          <Input id="industry" name="industry" maxLength={120} />
        </div>
        <div>
          <Label htmlFor="city">{t("cityCol")}</Label>
          <Input id="city" name="city" maxLength={100} />
        </div>
        <div>
          <Label htmlFor="phone">Tel</Label>
          <Input id="phone" name="phone" maxLength={50} />
        </div>
        <div>
          <Label htmlFor="email">{tc("email")}</Label>
          <Input id="email" name="email" type="email" maxLength={200} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="website">Website</Label>
          <Input id="website" name="website" maxLength={300} />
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
