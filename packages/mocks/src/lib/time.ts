const KARACHI_OFFSET_MS = 5 * 60 * 60 * 1000; // UTC+5, no daylight saving.

/** `YYYY-MM-DD` for the Karachi calendar day `offset` days from now. */
export function karachiDay(offset = 0, now = Date.now()): string {
  const local = new Date(now + KARACHI_OFFSET_MS + offset * 86_400_000);
  return local.toISOString().slice(0, 10);
}

/** UTC instant for a Karachi wall-clock time on a Karachi day. */
export function karachiInstant(day: string, hhmm: string): string {
  const utc = Date.parse(`${day}T${hhmm}:00.000Z`) - KARACHI_OFFSET_MS;
  return new Date(utc).toISOString();
}

export const minutesAgo = (minutes: number, now = Date.now()): string =>
  new Date(now - minutes * 60_000).toISOString();

export const addHours = (iso: string, hours: number): string =>
  new Date(Date.parse(iso) + hours * 3_600_000).toISOString();
