'use client';

import type { TimeWindow } from '@dhulai/contracts';
import {
  formatKarachiDate,
  formatPKR,
  formatPkMobile,
  karachiDayKey,
  karachiParts,
} from '@dhulai/utils';
import { useTranslations } from 'next-intl';

const DAY_MS = 86_400_000;
const hour12 = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);

/** "6 – 8 pm" (prototype style: the end carries am/pm). */
export const formatHours = (startHour: number, endHour: number): string =>
  `${hour12(startHour)} – ${hour12(endHour)} ${endHour < 12 ? 'am' : 'pm'}`;

/** Slot times from the API are Karachi "HH:mm". */
export const formatSlot = (start: string, end: string): string =>
  formatHours(Number(start.slice(0, 2)), Number(end.slice(0, 2)));

/**
 * The customer app's display helpers, for the web: money is integer paisa and
 * dates show in Pakistan time whatever the browser's time zone is. Call only
 * in the browser (relative days read the clock).
 */
export function useFormat() {
  const t = useTranslations();
  const day = (iso: string, now = new Date()): string => {
    const key = karachiDayKey(new Date(iso));
    if (key === karachiDayKey(now)) return t('app.today');
    if (key === karachiDayKey(new Date(now.getTime() + DAY_MS))) return t('app.tomorrow');
    const p = karachiParts(new Date(iso));
    return `${p.weekday} ${p.day}`;
  };
  const dayMonth = (iso: string): string => {
    const relative = day(iso);
    return relative === t('app.today') || relative === t('app.tomorrow')
      ? relative
      : formatKarachiDate(new Date(iso));
  };
  const window = (w: TimeWindow): string =>
    formatHours(karachiParts(new Date(w.start)).hour, karachiParts(new Date(w.end)).hour);
  return {
    money: (paisa: number) => formatPKR(paisa),
    phone: (e164: string) => formatPkMobile(e164, 'international'),
    pieces: (count: number) => t('app.pieces', { count }),
    day,
    dayMonth,
    window,
    dayWindow: (w: TimeWindow) => t('app.dayWindow', { day: dayMonth(w.start), window: window(w) }),
  };
}
