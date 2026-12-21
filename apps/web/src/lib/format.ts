import {
  formatKarachiDate,
  formatKarachiTime,
  formatPKR,
  formatPKRCompact,
  karachiParts,
} from '@dhulai/utils';

/**
 * Display helpers. Money is always integer paisa from the API; dates show in
 * Pakistan time whatever the browser's own time zone is.
 */
export const rs = (paisa: number): string => formatPKR(paisa);
export const rsCompact = (paisa: number): string => formatPKRCompact(paisa);

/** Signed amount for the ledger: "+ Rs 1,240" / "– Rs 1,950". */
export const rsSigned = (paisa: number): string =>
  `${paisa < 0 ? '–' : '+'} ${formatPKR(Math.abs(paisa))}`;

export const time = (iso: string): string => formatKarachiTime(new Date(iso));
export const date = (iso: string): string => formatKarachiDate(new Date(iso));

/** "6 – 8 pm" from a slot window (prototype style: the end carries am/pm). */
export function windowLabel(startIso: string, endIso: string): string {
  const hour = (iso: string) => karachiParts(new Date(iso)).hour;
  const h12 = (h: number) => (h % 12 === 0 ? 12 : h % 12);
  const end = hour(endIso);
  return `${h12(hour(startIso))} – ${h12(end)} ${end < 12 ? 'am' : 'pm'}`;
}

/** Rupees typed into a form, to paisa. Null when it isn't a whole, positive amount. */
export function paisaFromRupees(text: string): number | null {
  const trimmed = text.replace(/[,\s]/g, '');
  if (!/^\d{1,7}$/.test(trimmed)) return null;
  return Number(trimmed) * 100;
}
