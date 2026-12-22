export type CalendarKpiEvent = {
  startsAt: string;
  endsAt: string;
  meetUrl: string | null;
};

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeekMonday(date: Date) {
  const start = startOfDay(date);
  const offset = (start.getDay() + 6) % 7;
  return addDays(start, -offset);
}

export function percentDelta(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export function eventHours(event: CalendarKpiEvent) {
  const start = new Date(event.startsAt).getTime();
  const end = new Date(event.endsAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return (end - start) / 3_600_000;
}

function inRange(iso: string, from: Date, to: Date) {
  const time = new Date(iso).getTime();
  return time >= from.getTime() && time < to.getTime();
}

export function computeCalendarKpis(events: CalendarKpiEvent[], now: Date) {
  const todayStart = startOfDay(now);
  const tomorrow = addDays(todayStart, 1);
  const yesterday = addDays(todayStart, -1);
  const weekStart = startOfWeekMonday(now);
  const nextWeek = addDays(weekStart, 7);
  const lastWeek = addDays(weekStart, -7);

  const todayEvents = events.filter((event) => inRange(event.startsAt, todayStart, tomorrow));
  const yesterdayEvents = events.filter((event) => inRange(event.startsAt, yesterday, todayStart));
  const weekEvents = events.filter((event) => inRange(event.startsAt, weekStart, nextWeek));
  const lastWeekEvents = events.filter((event) => inRange(event.startsAt, lastWeek, weekStart));

  const meetings = weekEvents.filter((event) => Boolean(event.meetUrl)).length;
  const lastMeetings = lastWeekEvents.filter((event) => Boolean(event.meetUrl)).length;
  const hours = weekEvents.reduce((sum, event) => sum + eventHours(event), 0);
  const lastHours = lastWeekEvents.reduce((sum, event) => sum + eventHours(event), 0);

  return {
    today: todayEvents.length,
    todayDelta: percentDelta(todayEvents.length, yesterdayEvents.length),
    week: weekEvents.length,
    weekDelta: percentDelta(weekEvents.length, lastWeekEvents.length),
    meetings,
    meetingsDelta: percentDelta(meetings, lastMeetings),
    hours: Math.round(hours * 10) / 10,
    hoursDelta: percentDelta(hours, lastHours),
  };
}

export function formatBookedHours(hours: number) {
  const rounded = Math.round(hours * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}h`;
}
