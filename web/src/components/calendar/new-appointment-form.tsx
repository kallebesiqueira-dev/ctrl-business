"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createAppointment } from "@/server/calendar/actions";

export function NewAppointmentForm({
  leads,
}: {
  leads: Array<{ id: string; companyName: string }>;
}) {
  const t = useTranslations("calendar");
  const tc = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    const form = new FormData(e.currentTarget);
    const leadId = String(form.get("leadId") ?? "");

    const res = await createAppointment({
      title: String(form.get("title") ?? ""),
      startsAt: new Date(String(form.get("startsAt"))),
      durationMinutes: Number(form.get("duration") ?? 30),
      leadId: leadId || undefined,
      withMeet: Boolean(form.get("withMeet")),
    });
    setLoading(false);
    if (res.ok) {
      setNotice({
        kind: "ok",
        text: res.meetUrl ? t("createdWithMeet", { url: res.meetUrl }) : t("created"),
      });
      router.refresh();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t("newAppointment")}
      </Button>
    );
  }

  return (
    <Card className="w-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t("newAppointment")}</h3>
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
          <Label htmlFor="ev-title">{t("eventTitle")}</Label>
          <Input id="ev-title" name="title" required maxLength={200} />
        </div>
        <div>
          <Label htmlFor="ev-start">{t("date")}</Label>
          <Input id="ev-start" name="startsAt" type="datetime-local" required />
        </div>
        <div>
          <Label htmlFor="ev-duration">{t("duration")}</Label>
          <Input
            id="ev-duration"
            name="duration"
            type="number"
            min={15}
            max={480}
            step={15}
            defaultValue={30}
            required
          />
        </div>
        <div>
          <Label htmlFor="ev-lead">{t("lead")}</Label>
          <select
            id="ev-lead"
            name="leadId"
            className="h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          >
            <option value="">{t("noLead")}</option>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.companyName}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink-soft">
          <input type="checkbox" name="withMeet" className="size-4 rounded accent-brand-600" />
          {t("withMeet")}
        </label>
        {notice && (
          <p
            role={notice.kind === "error" ? "alert" : "status"}
            className={
              notice.kind === "error"
                ? "rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 sm:col-span-2"
                : "break-all rounded-lg bg-positive-soft px-3 py-2 text-sm text-positive sm:col-span-2"
            }
          >
            {notice.text}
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
