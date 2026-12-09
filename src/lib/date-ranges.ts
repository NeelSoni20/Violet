export const APP_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

export type DateRangePreset = "7d" | "30d" | "90d" | "1y" | "mtd" | "ytd";

export type DateRange = {
  preset: DateRangePreset | "custom";
  start: Date;
  end: Date;
};

export type DashboardDateRanges = {
  timeZone: string;
  now: Date;
  today: { start: Date; end: Date };
  yesterday: { start: Date; end: Date };
  thisWeek: { start: Date; end: Date };
  lastWeek: { start: Date; end: Date };
  thisMonth: { start: Date; end: Date };
  last7Days: { start: Date; end: Date };
};

function getTimeZoneDateParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const map = new Map<string, string>();
  for (const part of formatter.formatToParts(date)) {
    map.set(part.type, part.value);
  }

  return {
    year: Number(map.get("year")),
    month: Number(map.get("month")),
    day: Number(map.get("day")),
    hour: Number(map.get("hour") === "24" ? 0 : map.get("hour")),
    minute: Number(map.get("minute")),
    second: Number(map.get("second")),
  };
}

export function startOfDayInTimeZone(
  year: number,
  month: number,
  day: number,
  timeZone: string = APP_TIMEZONE,
): Date {
  const utcGuess = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  const tzParts = getTimeZoneDateParts(utcGuess, timeZone);
  const asUtcMs = Date.UTC(
    tzParts.year,
    tzParts.month - 1,
    tzParts.day,
    tzParts.hour,
    tzParts.minute,
    tzParts.second,
    0,
  );
  const offsetMs = asUtcMs - utcGuess.getTime();
  return new Date(utcGuess.getTime() - offsetMs);
}

function shiftCalendarDay(
  year: number,
  month: number,
  day: number,
  deltaDays: number,
) {
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function getDashboardDateRanges(
  now: Date = new Date(),
  timeZone: string = APP_TIMEZONE,
): DashboardDateRanges {
  const todayParts = getTimeZoneDateParts(now, timeZone);
  const todayStart = startOfDayInTimeZone(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    timeZone,
  );

  const yesterdayCal = shiftCalendarDay(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    -1,
  );
  const yesterdayStart = startOfDayInTimeZone(
    yesterdayCal.year,
    yesterdayCal.month,
    yesterdayCal.day,
    timeZone,
  );

  const dayOfWeek = new Date(
    Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day),
  ).getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const thisMondayCal = shiftCalendarDay(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    -daysSinceMonday,
  );
  const thisWeekStart = startOfDayInTimeZone(
    thisMondayCal.year,
    thisMondayCal.month,
    thisMondayCal.day,
    timeZone,
  );

  const lastMondayCal = shiftCalendarDay(
    thisMondayCal.year,
    thisMondayCal.month,
    thisMondayCal.day,
    -7,
  );
  const lastWeekStart = startOfDayInTimeZone(
    lastMondayCal.year,
    lastMondayCal.month,
    lastMondayCal.day,
    timeZone,
  );

  const thisMonthStart = startOfDayInTimeZone(
    todayParts.year,
    todayParts.month,
    1,
    timeZone,
  );

  const last7Cal = shiftCalendarDay(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    -6,
  );
  const last7DaysStart = startOfDayInTimeZone(
    last7Cal.year,
    last7Cal.month,
    last7Cal.day,
    timeZone,
  );

  return {
    timeZone,
    now,
    today: { start: todayStart, end: now },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: now },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
    thisMonth: { start: thisMonthStart, end: now },
    last7Days: { start: last7DaysStart, end: now },
  };
}

export function getCalendarDayKey(
  value: string | Date,
  timeZone: string = APP_TIMEZONE,
): string {
  const date = value instanceof Date ? value : new Date(value);
  const { year, month, day } = getTimeZoneDateParts(date, timeZone);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function resolveDateRange(
  preset: string = "30d",
  customStart?: string | null,
  customEnd?: string | null,
): DateRange {
  const now = new Date();
  const todayParts = getTimeZoneDateParts(now, APP_TIMEZONE);
  const tomorrowCal = shiftCalendarDay(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    1,
  );
  const todayEndExclusive = startOfDayInTimeZone(
    tomorrowCal.year,
    tomorrowCal.month,
    tomorrowCal.day,
    APP_TIMEZONE,
  );

  if (customStart) {
    const parsedStart = new Date(customStart);
    if (!Number.isNaN(parsedStart.getTime())) {
      const startParts = getTimeZoneDateParts(parsedStart, APP_TIMEZONE);
      const start = startOfDayInTimeZone(
        startParts.year,
        startParts.month,
        startParts.day,
        APP_TIMEZONE,
      );
      let end = todayEndExclusive;
      if (customEnd) {
        const parsedEnd = new Date(customEnd);
        if (!Number.isNaN(parsedEnd.getTime())) {
          const endParts = getTimeZoneDateParts(parsedEnd, APP_TIMEZONE);
          const nextCal = shiftCalendarDay(
            endParts.year,
            endParts.month,
            endParts.day,
            1,
          );
          end = startOfDayInTimeZone(
            nextCal.year,
            nextCal.month,
            nextCal.day,
            APP_TIMEZONE,
          );
        }
      }
      return { preset: "custom", start, end };
    }
  }

  let deltaDays = -29;
  let resolvedPreset: DateRangePreset = "30d";
  switch (preset) {
    case "7d":
      deltaDays = -6;
      resolvedPreset = "7d";
      break;
    case "90d":
      deltaDays = -89;
      resolvedPreset = "90d";
      break;
    case "1y":
      deltaDays = -365;
      resolvedPreset = "1y";
      break;
    case "mtd": {
      const start = startOfDayInTimeZone(
        todayParts.year,
        todayParts.month,
        1,
        APP_TIMEZONE,
      );
      return { preset: "mtd", start, end: now };
    }
    case "ytd": {
      const start = startOfDayInTimeZone(todayParts.year, 1, 1, APP_TIMEZONE);
      return { preset: "ytd", start, end: now };
    }
    default:
      deltaDays = -29;
      resolvedPreset = "30d";
  }

  const startCal = shiftCalendarDay(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    deltaDays,
  );
  const start = startOfDayInTimeZone(
    startCal.year,
    startCal.month,
    startCal.day,
    APP_TIMEZONE,
  );

  return { preset: resolvedPreset, start, end: now };
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
