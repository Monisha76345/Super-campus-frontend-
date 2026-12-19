import { OUTPASS_CURFEW_HOUR } from '@/features/outpass/constants/outpass.constants';
import type { OutpassItem, OutpassStatus } from '@/features/outpass/types/outpass.types';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];

function isSameCalendarDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isAfterCurfew(time: Date): boolean {
  return time.getHours() > OUTPASS_CURFEW_HOUR || (time.getHours() === OUTPASS_CURFEW_HOUR && time.getMinutes() > 0);
}

/** A day outpass returns on the departure day, no later than the curfew; anything else is LEAVE. */
export function isSameDayOutpass(departure: Date | null, returnTime: Date): boolean {
  const sameDay = departure ? isSameCalendarDay(departure, returnTime) : true;
  return sameDay && !isAfterCurfew(returnTime);
}

export function formatOutpassDate(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}, ${hours}:${minutes}`;
}

const ACTIVE_STATUS_PRIORITY: Partial<Record<OutpassStatus, number>> = { ACTIVE: 1, APPROVED: 2, PENDING: 3 };

/** The pass the student should see first: ACTIVE, then APPROVED, then PENDING, earliest departure first. */
export function pickActiveOutpass(items: readonly OutpassItem[]): OutpassItem | null {
  const live = items.filter((item) => ACTIVE_STATUS_PRIORITY[item.status] !== undefined);
  live.sort((a, b) => {
    const byPriority = (ACTIVE_STATUS_PRIORITY[a.status] ?? 0) - (ACTIVE_STATUS_PRIORITY[b.status] ?? 0);
    if (byPriority !== 0) return byPriority;
    return new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
  });
  return live[0] ?? null;
}
