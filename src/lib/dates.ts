// ISO 8601 weeks: they start on Monday, and week 1 is the one containing the
// year's first Thursday. All math is in UTC so the server timezone never matters.

const DAY_MS = 86_400_000;
const WEEK_ID = /^(\d{4})-S(\d{2})$/;

/** Edition id (`AAAA-SNN`) of the ISO week that contains `date`. */
export function isoWeekId(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = d.getUTCDay() || 7;
  // The Thursday of the same week decides which year the week belongs to.
  d.setUTCDate(d.getUTCDate() + 4 - weekday);
  const year = d.getUTCFullYear();
  const week = Math.ceil(((d.getTime() - Date.UTC(year, 0, 1)) / DAY_MS + 1) / 7);
  return `${year}-S${String(week).padStart(2, '0')}`;
}

export function parseWeekId(id: string): { year: number; week: number } | null {
  const match = WEEK_ID.exec(id);
  return match ? { year: Number(match[1]), week: Number(match[2]) } : null;
}

/** Monday and Sunday of an edition's ISO week. */
export function isoWeekRange(id: string): { start: Date; end: Date } {
  const parsed = parseWeekId(id);
  if (!parsed) throw new Error(`Invalid edition id: ${id}`);
  // January 4th always falls in ISO week 1.
  const jan4 = Date.UTC(parsed.year, 0, 4);
  const jan4Weekday = new Date(jan4).getUTCDay() || 7;
  const monday = jan4 - (jan4Weekday - 1) * DAY_MS + (parsed.week - 1) * 7 * DAY_MS;
  return { start: new Date(monday), end: new Date(monday + 6 * DAY_MS) };
}
