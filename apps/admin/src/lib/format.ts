import type { TimeWindow } from '@dhulai/contracts';
import {
  formatKarachiDate,
  formatPKR,
  formatPkMobile,
  karachiDayKey,
  karachiParts,
} from '@dhulai/utils';
import { useTranslations } from 'use-intl';

const hour12 = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);
const suffix = (hour: number) => (hour < 12 ? 'am' : 'pm');

/** "6 – 8 pm", "9 – 11 am", "11 – 1 pm" (prototype style: the end carries am/pm). */
export function formatHours(startHour: number, endHour: number): string {
  return `${hour12(startHour)} – ${hour12(endHour)} ${suffix(endHour)}`;
}

/** Slot times from the API are Karachi "HH:mm". */
export const formatSlot = (start: string, end: string): string =>
  formatHours(Number(start.slice(0, 2)), Number(end.slice(0, 2)));

const DAY_MS = 86_400_000;

/**
 * Display helpers. Money is always integer paisa from the API; dates are
 * shown in Pakistan time whatever the phone's own time zone is.
 */
export function useFormat() {
  const t = useTranslations();

  /** "Today", "Tomorrow" or "Sun 13". */
  const day = (iso: string, now = new Date()): string => {
    const key = karachiDayKey(new Date(iso));
    if (key === karachiDayKey(now)) return t('app.today');
    if (key === karachiDayKey(new Date(now.getTime() + DAY_MS))) return t('app.tomorrow');
    const p = karachiParts(new Date(iso));
    return `${p.weekday} ${p.day}`;
  };

  /** "Mon 14 Dec" (or Today / Tomorrow). */
  const dayMonth = (iso: string, now = new Date()): string => {
    const relative = day(iso, now);
    return relative === t('app.today') || relative === t('app.tomorrow')
      ? relative
      : formatKarachiDate(new Date(iso));
  };

  const window = (w: TimeWindow): string =>
    formatHours(karachiParts(new Date(w.start)).hour, karachiParts(new Date(w.end)).hour);

  /** "Today, 6 – 8 pm". */
  const dayWindow = (w: TimeWindow): string =>
    t('app.dayWindow', { day: dayMonth(w.start), window: window(w) });

  return {
    money: (paisa: number) => formatPKR(paisa),
    /** For count-up animations, whose in-between values are fractions of a paisa. */
    countingMoney: (paisa: number) => formatPKR(Math.round(paisa)),
    phone: (e164: string) => formatPkMobile(e164, 'international'),
    pieces: (count: number) => t('app.pieces', { count }),
    /** "+9%", "–3%". */
    percentChange: (percent: number) => `${percent >= 0 ? '+' : '–'}${Math.abs(percent)}%`,
    /** "Rs 1.23M", "Rs 780k", "Rs 950" for chart labels and big totals. */
    compactMoney: (paisa: number) => {
      const rupees = Math.round(paisa / 100);
      if (rupees >= 1_000_000)
        return `Rs ${(rupees / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
      if (rupees >= 1_000) return `Rs ${Math.round(rupees / 1_000)}k`;
      return `Rs ${rupees}`;
    },
    day,
    dayMonth,
    window,
    dayWindow,
  };
}
