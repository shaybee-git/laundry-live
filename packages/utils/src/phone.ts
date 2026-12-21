/**
 * Pakistani mobile numbers. Stored in E.164 (`+923001234567`), shown as
 * `0300 123 4567` (or `+92 300 123 4567`). Mobile numbers are 3 followed by
 * nine digits after the country code.
 */
const E164_PK_MOBILE = /^\+923\d{9}$/;

/**
 * Accepts the common ways people type a number (`0300-1234567`,
 * `+92 300 1234567`, `923001234567`, `00923001234567`, `3001234567`) and
 * returns E.164, or `null` when it is not a Pakistani mobile number.
 */
export function normalizePkMobile(input: string): string | null {
  const trimmed = input.trim();
  if (!/^[+\d\s\-().]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, '');
  let national: string;
  if (digits.startsWith('0092')) national = digits.slice(4);
  else if (digits.startsWith('92') && digits.length === 12) national = digits.slice(2);
  else if (digits.startsWith('0')) national = digits.slice(1);
  else national = digits;
  const e164 = `+92${national}`;
  return E164_PK_MOBILE.test(e164) ? e164 : null;
}

export const isValidPkMobile = (input: string): boolean => normalizePkMobile(input) !== null;

/** `formatPkMobile('+923001234567')` → "0300 123 4567". Throws on invalid input. */
export function formatPkMobile(e164: string, style: 'local' | 'international' = 'local'): string {
  if (!E164_PK_MOBILE.test(e164)) throw new RangeError('Not an E.164 Pakistani mobile number');
  const n = e164.slice(3); // 3001234567
  return style === 'local'
    ? `0${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`
    : `+92 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}
