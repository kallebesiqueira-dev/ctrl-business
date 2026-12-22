import { describe, expect, it } from "vitest";
import {
  computeCalendarKpis,
  formatBookedHours,
  startOfWeekMonday,
} from "@/lib/calendar-kpis";

describe("calendar KPIs", () => {
  it("starts the week on Monday", () => {
    const monday = startOfWeekMonday(new Date(2026, 11, 22));
    expect(monday.getFullYear()).toBe(2026);
    expect(monday.getMonth()).toBe(11);
    expect(monday.getDate()).toBe(21);
  });

  it("counts real events without inventing values", () => {
    const now = new Date(2026, 11, 22, 12, 0, 0);
    const kpis = computeCalendarKpis(
      [
        {
          startsAt: new Date(2026, 11, 22, 10, 0, 0).toISOString(),
          endsAt: new Date(2026, 11, 22, 11, 0, 0).toISOString(),
          meetUrl: "https://meet.google.com/abc",
        },
        {
          startsAt: new Date(2026, 11, 23, 14, 0, 0).toISOString(),
          endsAt: new Date(2026, 11, 23, 15, 30, 0).toISOString(),
          meetUrl: null,
        },
      ],
      now
    );

    expect(kpis.today).toBe(1);
    expect(kpis.week).toBe(2);
    expect(kpis.meetings).toBe(1);
    expect(kpis.hours).toBe(2.5);
    expect(formatBookedHours(kpis.hours)).toBe("2.5h");
    expect(formatBookedHours(0)).toBe("0h");
  });
});
