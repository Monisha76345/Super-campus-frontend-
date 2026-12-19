/** ISO `YYYY-MM-DD` for today plus `offsetDays`. */
export function isoDateFromToday(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

/** `HH:mm:ss` → `HH:mm`. */
export const toClockTime = (time: string | null | undefined) => time?.slice(0, 5) ?? '';
