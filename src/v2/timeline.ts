const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Sep 2025" (or "September 2025") → 1 September 2025. Null for anything else. */
export function parseMonth(text: string): Date | null {
  const match = /([A-Za-z]{3})[A-Za-z]*\s+(\d{4})/.exec(text);
  if (!match) return null;
  const month = monthNames.indexOf(match[1]!.toLowerCase());
  return month < 0 ? null : new Date(Number(match[2]), month, 1);
}

/** One entry per month from the start month to this month, oldest first. */
export function monthsSince(start: Date, now: Date) {
  const months: { year: number; month: number }[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cursor <= now) {
    months.push({ year: cursor.getFullYear(), month: cursor.getMonth() });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

/** Whole months from `start` to `date` (0 when they are the same month). */
export function monthOffset(start: Date, date: Date) {
  return (date.getFullYear() - start.getFullYear()) * 12 + date.getMonth() - start.getMonth();
}

/**
 * "Jul 2024 — Jun 2025", "Sep 2025 — Present" or "" → first and last month, as offsets from
 * `start`. An empty period means "throughout": the whole span. Last is inclusive.
 */
export function periodSpan(period: string, start: Date, now: Date) {
  const total = monthOffset(start, now);
  const [from, to] = period.split(/\s+[—–-]\s+/);
  const first = from ? parseMonth(from) : null;
  if (!first) return { first: 0, last: total, ongoing: true };
  const end = to && !/present/i.test(to) ? parseMonth(to) : null;
  return {
    first: Math.max(0, monthOffset(start, first)),
    last: end ? Math.min(total, monthOffset(start, end)) : total,
    ongoing: !end,
  };
}
