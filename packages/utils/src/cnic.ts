/**
 * Pakistani CNIC numbers: 13 digits shown as `#####-#######-#`.
 * Only the format is checked here; identity checks happen through the
 * verification adapter (manual review at launch, see docs/DECISIONS.md).
 */
const CNIC_FORMATTED = /^\d{5}-\d{7}-\d$/;

/** Returns `35202-1234567-1`, or `null` if the input is not a CNIC. */
export function normalizeCnic(input: string): string | null {
  const trimmed = input.trim();
  if (!/^[\d\s-]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length !== 13) return null;
  if (trimmed.includes('-') && !CNIC_FORMATTED.test(trimmed)) return null;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export const isValidCnic = (input: string): boolean => normalizeCnic(input) !== null;

/** `maskCnic('35202-1234567-1')` → "35202-*****67-1" (master prompt §0.2). */
export function maskCnic(cnic: string): string {
  const normalized = normalizeCnic(cnic);
  if (!normalized) throw new RangeError('Not a CNIC number');
  return `${normalized.slice(0, 6)}*****${normalized.slice(11)}`;
}
