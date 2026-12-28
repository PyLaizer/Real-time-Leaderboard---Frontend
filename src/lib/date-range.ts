const UTC_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const MAX_REPORT_RANGE_DAYS = 366;

export function getUtcTodayDateString(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseUtcDateString(value: string): Date | null {
  const match = UTC_DATE_REGEX.exec(value.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isValidUtcDateString(value: string): boolean {
  return parseUtcDateString(value) !== null;
}

export function shiftUtcDateString(dateStr: string, deltaDays: number): string {
  const parsed = parseUtcDateString(dateStr);
  if (!parsed) {
    return getUtcTodayDateString();
  }
  const shifted = new Date(parsed.getTime() + deltaDays * MS_PER_DAY);
  return getUtcTodayDateString(shifted);
}

/**
 * Returns the inclusive number of days between two valid UTC `YYYY-MM-DD` strings.
 */
export function getUtcDateRangeDays(from: string, to: string): number | null {
  const start = parseUtcDateString(from);
  const end = parseUtcDateString(to);
  if (!start || !end) {
    return null;
  }
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
}

export function validateReportDateRange(from: string, to: string): string | null {
  const start = parseUtcDateString(from);
  if (!start) {
    return "Start date must be a valid YYYY-MM-DD UTC date.";
  }
  const end = parseUtcDateString(to);
  if (!end) {
    return "End date must be a valid YYYY-MM-DD UTC date.";
  }
  if (start.getTime() > end.getTime()) {
    return "Start date must be on or before the end date.";
  }
  const spanDays = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
  if (spanDays > MAX_REPORT_RANGE_DAYS) {
    return `Date range cannot exceed ${MAX_REPORT_RANGE_DAYS} days.`;
  }
  return null;
}

export function getDefaultReportRange(days: 7 | 30 | 90 = 7): { from: string; to: string } {
  const to = getUtcTodayDateString();
  const from = shiftUtcDateString(to, -(days - 1));
  return { from, to };
}

export function formatUtcRangeHeading(from: string, to: string): string {
  const start = parseUtcDateString(from);
  const end = parseUtcDateString(to);
  if (!start || !end) {
    return `${from} – ${to} (UTC)`;
  }

  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const startFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  }).format(start);
  const endFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(end);

  return `${startFmt} – ${endFmt} (UTC)`;
}
