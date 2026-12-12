/**
 * Dates and times for Pakistan. Instants are stored in UTC (ISO 8601) and
 * shown in Asia/Karachi. Formats follow the prototype: "Sat 12 Dec",
 * "Saturday, 12 Dec", "8 pm", "2:14 pm".
 */
export const KARACHI_TIME_ZONE = 'Asia/Karachi';

const partsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: KARACHI_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  weekday: 'short',
  hourCycle: 'h23',
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

export interface KarachiParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
}

/** Wall-clock parts of an instant in Asia/Karachi. */
export function karachiParts(date: Date): KarachiParts {
  if (Number.isNaN(date.getTime())) throw new RangeError('Invalid date');
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: String(parts.weekday),
  };
}

/** "Sat 12 Dec" (`style: 'short'`) or "Saturday, 12 Dec" (`style: 'long'`). */
export function formatKarachiDate(date: Date, style: 'short' | 'long' = 'short'): string {
  const p = karachiParts(date);
  const dayMonth = `${p.day} ${MONTHS[p.month - 1]}`;
  return style === 'short' ? `${p.weekday} ${dayMonth}` : `${WEEKDAYS[p.weekday]}, ${dayMonth}`;
}

/** "8 pm", "2:14 pm", "12 am". */
export function formatKarachiTime(date: Date): string {
  const { hour, minute } = karachiParts(date);
  const suffix = hour < 12 ? 'am' : 'pm';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return minute === 0 ? `${h12} ${suffix}` : `${h12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/** "2026-12-13": the Karachi calendar day, for grouping and slot keys. */
export function karachiDayKey(date: Date): string {
  const p = karachiParts(date);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

/** The UTC instant at which the Karachi day containing `date` starts. */
export function startOfKarachiDay(date: Date): Date {
  const p = karachiParts(date);
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const offsetMs = wallAsUtc - Math.floor(date.getTime() / 1000) * 1000;
  return new Date(Date.UTC(p.year, p.month - 1, p.day) - offsetMs);
}
