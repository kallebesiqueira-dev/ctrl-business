"use client";

import { CalendarBoard } from "@/components/calendar/calendar-board";
import {
  IntegrationCards,
  useMeetPreference,
} from "@/components/calendar/integration-cards";
import type { CalendarDashboardEvent } from "@/server/calendar-dashboard";

export function CalendarScreen({
  events,
  leads,
  locale,
  todayIso,
  connected,
  configured,
}: {
  events: CalendarDashboardEvent[];
  leads: Array<{ id: string; companyName: string }>;
  locale: string;
  todayIso: string;
  connected: boolean;
  configured: boolean;
}) {
  const defaultWithMeet = useMeetPreference();

  return (
    <div className="space-y-3">
      <CalendarBoard
        events={events}
        leads={leads}
        locale={locale}
        todayIso={todayIso}
        defaultWithMeet={defaultWithMeet}
      />
      <IntegrationCards connected={connected} configured={configured} />
    </div>
  );
}
