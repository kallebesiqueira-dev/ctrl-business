import { getTranslations, getFormatter, getLocale } from "next-intl/server";
import { eq } from "drizzle-orm";
import { CalendarDays, Video } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { NewAppointmentForm } from "@/components/calendar/new-appointment-form";
import { getCalendarState, disconnectCalendar } from "@/server/calendar/actions";
import { requireOrg } from "@/server/context";
import { getDb, schema } from "@/db";
import { cn } from "@/lib/utils";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getTranslations("calendar");
  const format = await getFormatter();
  const locale = await getLocale();
  const { error } = await searchParams;
  const state = await getCalendarState();

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">
              {t("title").split(" ").slice(0, 3).join(" ")}{" "}
              <span className="gradient-brand-text">
                {t("title").split(" ").slice(3).join(" ")}
              </span>
            </h1>
            <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
          </div>
          {state.connected ? (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-positive-soft px-3 py-1.5 text-xs font-semibold text-positive">
                ✓ {t("connected")}
              </span>
              <form
                action={async () => {
                  "use server";
                  await disconnectCalendar();
                }}
              >
                <button
                  type="submit"
                  className="text-xs font-semibold text-ink-faint hover:text-red-500"
                >
                  {t("disconnect")}
                </button>
              </form>
            </div>
          ) : state.configured ? (
            // Full-page navigation is required for the OAuth redirect.
            <a href="/api/google-calendar/connect" className={buttonVariants({})}>
              <CalendarDays className="size-4" />
              {t("connect")}
            </a>
          ) : (
            <p className="max-w-xs rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              {t("notConfigured")}
            </p>
          )}
        </div>
        {error === "oauth" && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {t("oauthError")}
          </p>
        )}
        {state.connected && state.connectionError && (
          <p role="alert" className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
            {t("connectionError")}
          </p>
        )}
      </Card>

      {state.connected && (
        <>
          <div className="flex justify-end">
            <AppointmentFormLoader />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <MonthGrid
              locale={locale}
              eventDays={
                new Set(
                  state.events.map((e) => new Date(e.startsAt).toDateString())
                )
              }
            />

            <Card>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
                {t("upcoming")}
              </h2>
              {state.events.length === 0 ? (
                <p className="text-sm text-ink-faint">{t("noEvents")}</p>
              ) : (
                <ul className="space-y-2">
                  {state.events.slice(0, 12).map((e) => (
                    <li
                      key={e.id}
                      className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3"
                    >
                      <span className="w-24 shrink-0 text-xs font-semibold text-brand-700">
                        {format.dateTime(new Date(e.startsAt), {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                        {e.title}
                      </span>
                      {e.meetUrl && (
                        <a
                          href={e.meetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                        >
                          <Video className="size-3.5" />
                          {t("joinMeet")}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {state.localEvents && state.localEvents.length > 0 && (
            <Card>
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
                {t("linkedEvents")}
              </h2>
              <ul className="space-y-2">
                {state.localEvents.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3 text-sm"
                  >
                    <span className="w-24 shrink-0 text-xs font-semibold text-brand-700">
                      {format.dateTime(e.startsAt, {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium text-ink">
                      {e.title}
                    </span>
                    {e.leadName && (
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                        {e.leadName}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

async function AppointmentFormLoader() {
  const ctx = await requireOrg();
  const leads = await getDb()
    .select({ id: schema.leads.id, companyName: schema.leads.companyName })
    .from(schema.leads)
    .where(eq(schema.leads.organizationId, ctx.organizationId))
    .orderBy(schema.leads.companyName)
    .limit(200);
  return <NewAppointmentForm leads={leads} />;
}

function MonthGrid({
  locale,
  eventDays,
}: {
  locale: string;
  eventDays: Set<string>;
}) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Monday-first offset (IT convention)
  const offset = (firstDay.getDay() + 6) % 7;

  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(now);
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
      new Date(2024, 0, i + 1) // 2024-01-01 is a Monday
    )
  );

  return (
    <Card>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
        {monthLabel}
      </h2>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {weekdays.map((d) => (
          <span key={d} className="pb-2 font-semibold text-ink-faint">
            {d}
          </span>
        ))}
        {Array.from({ length: offset }).map((_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = new Date(year, month, day);
          const isToday = day === now.getDate();
          const hasEvent = eventDays.has(date.toDateString());
          return (
            <span
              key={day}
              className={cn(
                "relative mx-auto flex size-9 items-center justify-center rounded-full text-sm",
                isToday ? "gradient-brand font-bold text-white" : "text-ink"
              )}
            >
              {day}
              {hasEvent && (
                <span
                  className={cn(
                    "absolute bottom-1 size-1.5 rounded-full",
                    isToday ? "bg-white" : "bg-brand-500"
                  )}
                />
              )}
            </span>
          );
        })}
      </div>
    </Card>
  );
}
