"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { AppointmentModal } from "@/components/calendar/appointment-modal";
import { GoogleMeetBadge } from "@/components/calendar/google-calendar-badge";
import { deleteAppointment } from "@/server/calendar/actions";
import type { CalendarDashboardEvent } from "@/server/calendar-dashboard";
import { cn } from "@/lib/utils";

function dayKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function sameDay(iso: string, key: string) {
  return dayKey(new Date(iso)) === key;
}

export function CalendarBoard({
  events,
  leads,
  locale,
  todayIso,
  defaultWithMeet,
}: {
  events: CalendarDashboardEvent[];
  leads: Array<{ id: string; companyName: string }>;
  locale: string;
  todayIso: string;
  defaultWithMeet: boolean;
}) {
  const t = useTranslations("calendar");
  const router = useRouter();
  const today = useMemo(() => new Date(todayIso), [todayIso]);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(() => dayKey(today));
  const [showAll, setShowAll] = useState(false);
  const [composer, setComposer] = useState<"new" | CalendarDashboardEvent | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(cursor);
  const weekdays = [
    t("weekdays.mon"),
    t("weekdays.tue"),
    t("weekdays.wed"),
    t("weekdays.thu"),
    t("weekdays.fri"),
    t("weekdays.sat"),
    t("weekdays.sun"),
  ];

  const eventDays = useMemo(() => {
    const days = new Set<string>();
    for (const event of events) days.add(dayKey(new Date(event.startsAt)));
    return days;
  }, [events]);

  const upcoming = useMemo(() => {
    const now = today.getTime() - 60 * 60_000;
    const future = events.filter((event) => new Date(event.startsAt).getTime() >= now);
    if (showAll) return future;
    return future.filter((event) => sameDay(event.startsAt, selectedKey));
  }, [events, selectedKey, showAll, today]);

  const visible = showAll ? upcoming : upcoming.slice(0, 6);

  async function onDelete(event: CalendarDashboardEvent) {
    if (!window.confirm(t("confirmDelete"))) return;
    setBusyId(event.id);
    const res = await deleteAppointment(event.id);
    setBusyId(null);
    setMenuId(null);
    if (res.ok) router.refresh();
    else window.alert(t(`errors.${res.error}`));
  }

  function openEvent(event: CalendarDashboardEvent) {
    if (event.meetUrl) {
      window.open(event.meetUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (event.htmlLink) {
      window.open(event.htmlLink, "_blank", "noopener,noreferrer");
      return;
    }
    if (event.leadId) router.push(`/app/leads/${event.leadId}`);
  }

  return (
    <>
      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.38fr)_minmax(280px,1fr)]">
        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-brand-50 hover:text-brand-700"
                aria-label={t("prevMonth")}
                onClick={() => setCursor(new Date(year, month - 1, 1))}
              >
                <ChevronLeft className="size-4" />
              </button>
              <h2 className="min-w-[9.5rem] text-center text-base font-bold capitalize text-ink">
                {monthLabel}
              </h2>
              <button
                type="button"
                className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-brand-50 hover:text-brand-700"
                aria-label={t("nextMonth")}
                onClick={() => setCursor(new Date(year, month + 1, 1))}
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setComposer("new")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 text-xs font-semibold text-white"
            >
              <Plus className="size-3.5" />
              {t("newAppointment")}
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {weekdays.map((day) => (
              <span key={day} className="pb-2 font-semibold text-ink-faint">
                {day}
              </span>
            ))}
            {Array.from({ length: offset }).map((_, index) => (
              <span key={`pad-${index}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const date = new Date(year, month, day);
              const key = dayKey(date);
              const selected = key === selectedKey;
              const hasEvent = eventDays.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedKey(key);
                    setShowAll(false);
                  }}
                  className={cn(
                    "relative mx-auto flex size-9 items-center justify-center rounded-full text-sm transition-colors",
                    selected
                      ? "bg-[#7C3AED] font-bold text-white"
                      : "text-ink hover:bg-brand-50"
                  )}
                >
                  {day}
                  {hasEvent && (
                    <span
                      className={cn(
                        "absolute bottom-1 size-1.5 rounded-full",
                        selected ? "bg-white" : "bg-brand-500"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <CalendarDays className="size-4 text-brand-600" />
              {t("upcoming")}
            </h2>
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="text-xs font-semibold text-brand-700 hover:text-brand-800"
            >
              {showAll ? t("viewLess") : `${t("viewAll")} →`}
            </button>
          </div>

          {visible.length === 0 ? (
            <p className="text-sm text-ink-faint">
              {showAll ? t("noEvents") : t("noEventsDay")}
            </p>
          ) : (
            <ul className="space-y-2">
              {visible.map((event) => {
                const time = new Intl.DateTimeFormat(locale, {
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(event.startsAt));
                const subtitle =
                  event.leadName ||
                  event.description ||
                  new Intl.DateTimeFormat(locale, {
                    day: "2-digit",
                    month: "short",
                  }).format(new Date(event.startsAt));
                return (
                  <li
                    key={event.id}
                    className="relative flex items-center gap-3 rounded-2xl px-1 py-2"
                  >
                    <span className="w-[3.4rem] shrink-0 rounded-full bg-brand-50 px-2 py-1 text-center text-xs font-bold text-brand-700">
                      {time}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{event.title}</p>
                      <p className="truncate text-xs text-ink-faint">{subtitle}</p>
                    </div>
                    {event.meetUrl && (
                      <a
                        href={event.meetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg hover:bg-brand-50"
                        aria-label={t("joinMeet")}
                      >
                        <GoogleMeetBadge className="size-6" />
                      </a>
                    )}
                    <button
                      type="button"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-faint hover:bg-surface hover:text-ink"
                      aria-label={t("actions")}
                      onClick={() => setMenuId((current) => (current === event.id ? null : event.id))}
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                    {menuId === event.id && (
                      <div className="absolute right-0 top-10 z-20 w-36 rounded-xl border border-brand-100 bg-white py-1 shadow-lg">
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left text-xs font-medium text-ink hover:bg-brand-50"
                          onClick={() => {
                            setMenuId(null);
                            openEvent(event);
                          }}
                        >
                          {t("open")}
                        </button>
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left text-xs font-medium text-ink hover:bg-brand-50"
                          onClick={() => {
                            setMenuId(null);
                            setComposer(event);
                          }}
                        >
                          {t("edit")}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === event.id}
                          className="block w-full px-3 py-1.5 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                          onClick={() => onDelete(event)}
                        >
                          {t("delete")}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {composer && (
        <AppointmentModal
          leads={leads}
          selectedDayIso={selectedKey}
          defaultWithMeet={defaultWithMeet}
          event={composer === "new" ? null : composer}
          onClose={() => setComposer(null)}
        />
      )}
    </>
  );
}
