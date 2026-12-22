"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import {
  createAppointment,
  updateAppointment,
} from "@/server/calendar/actions";
import type { CalendarDashboardEvent } from "@/server/calendar-dashboard";

function toLocalInput(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultStart(dayIso: string) {
  const dayOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayIso);
  const date = dayOnly
    ? new Date(Number(dayOnly[1]), Number(dayOnly[2]) - 1, Number(dayOnly[3]), 10, 0, 0, 0)
    : new Date(dayIso);
  if (!dayOnly) date.setHours(10, 0, 0, 0);
  return toLocalInput(date.toISOString());
}

function durationFromEvent(event: CalendarDashboardEvent) {
  const minutes = Math.round(
    (new Date(event.endsAt).getTime() - new Date(event.startsAt).getTime()) / 60_000
  );
  return Number.isFinite(minutes) && minutes >= 15 ? minutes : 30;
}

export function AppointmentModal({
  leads,
  selectedDayIso,
  defaultWithMeet,
  event,
  onClose,
}: {
  leads: Array<{ id: string; companyName: string }>;
  selectedDayIso: string;
  defaultWithMeet: boolean;
  event?: CalendarDashboardEvent | null;
  onClose: () => void;
}) {
  const t = useTranslations("calendar");
  const tc = useTranslations("common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const editing = Boolean(event);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    const form = new FormData(e.currentTarget);
    const leadId = String(form.get("leadId") ?? "");
    const payload = {
      title: String(form.get("title") ?? ""),
      startsAt: new Date(String(form.get("startsAt"))),
      durationMinutes: Number(form.get("duration") ?? 30),
      leadId: leadId || undefined,
      withMeet: Boolean(form.get("withMeet")),
    };

    const res = event
      ? await updateAppointment({ ...payload, eventId: event.id })
      : await createAppointment(payload);
    setLoading(false);
    if (res.ok) {
      setNotice({
        kind: "ok",
        text: event
          ? t("updated")
          : res.meetUrl
            ? t("createdWithMeet", { url: res.meetUrl })
            : t("created"),
      });
      router.refresh();
      onClose();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#2d0e5e]/40 p-3 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-modal-title"
        className="w-full max-w-lg rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-28px_rgb(76_29_149_/_0.55)]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 id="appointment-modal-title" className="text-sm font-bold text-ink">
            {editing ? t("editAppointment") : t("newAppointment")}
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
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="ev-title">{t("eventTitle")}</Label>
            <Input
              id="ev-title"
              name="title"
              required
              maxLength={200}
              defaultValue={event?.title ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="ev-start">{t("date")}</Label>
            <Input
              id="ev-start"
              name="startsAt"
              type="datetime-local"
              required
              defaultValue={event ? toLocalInput(event.startsAt) : defaultStart(selectedDayIso)}
            />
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
              defaultValue={event ? durationFromEvent(event) : 30}
              required
            />
          </div>
          <div>
            <Label htmlFor="ev-lead">{t("lead")}</Label>
            <select
              id="ev-lead"
              name="leadId"
              defaultValue={event?.leadId ?? ""}
              className="h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
            >
              <option value="">{t("noLead")}</option>
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.companyName}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="withMeet"
              defaultChecked={event ? Boolean(event.meetUrl) : defaultWithMeet}
              className="size-4 rounded accent-brand-600"
            />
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
              {loading ? tc("loading") : editing ? t("save") : t("create")}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
