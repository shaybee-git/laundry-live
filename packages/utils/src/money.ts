/**
 * Money is stored and computed as integer paisa (100 paisa = Rs 1) so totals
 * never drift. Prices and totals are calculated on the server; these helpers
 * convert and format.
 */
const PAISA_PER_RUPEE = 100;
const GROUPING = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const GROUPING_2DP = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function assertPaisa(amount: number): void {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError(`Money must be a whole number of paisa, got ${amount}`);
  }
}

/** `rupeesToPaisa(12.5)` → 1250. Rounds to the nearest paisa. */
export function rupeesToPaisa(rupees: number): number {
  if (!Number.isFinite(rupees)) throw new RangeError(`Invalid rupee amount: ${rupees}`);
  const paisa = Math.round(rupees * PAISA_PER_RUPEE);
  assertPaisa(paisa);
  return paisa;
}

export function paisaToRupees(paisa: number): number {
  assertPaisa(paisa);
  return paisa / PAISA_PER_RUPEE;
}

export function sumPaisa(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => {
    assertPaisa(amount);
    const next = total + amount;
    assertPaisa(next);
    return next;
  }, 0);
}

/**
 * `percentOfPaisa(125_000, 12)` → 15_000 (12% commission on Rs 1,250).
 * Rounds half away from zero to the nearest paisa.
 */
export function percentOfPaisa(amount: number, percent: number): number {
  assertPaisa(amount);
  if (!Number.isFinite(percent)) throw new RangeError(`Invalid percent: ${percent}`);
  const raw = (amount * percent) / 100;
  return Math.sign(raw) * Math.round(Math.abs(raw));
}

/**
 * `formatPKR(125_000)` → "Rs 1,250"; `formatPKR(125_050)` → "Rs 1,250.50";
 * `formatPKR(-15_000)` → "-Rs 150". Whole rupees show no decimals.
 */
export function formatPKR(paisa: number): string {
  assertPaisa(paisa);
  const sign = paisa < 0 ? '-' : '';
  const abs = Math.abs(paisa);
  const rupees = abs / PAISA_PER_RUPEE;
  const text = abs % PAISA_PER_RUPEE === 0 ? GROUPING.format(rupees) : GROUPING_2DP.format(rupees);
  return `${sign}Rs ${text}`;
}

/**
 * Short form for dashboards: "Rs 590", "Rs 186.4k", "Rs 1.23M".
 * Keeps up to 3 significant digits.
 */
export function formatPKRCompact(paisa: number): string {
  assertPaisa(paisa);
  const sign = paisa < 0 ? '-' : '';
  const rupees = Math.abs(paisa) / PAISA_PER_RUPEE;
  const units: [number, string][] = [
    [1_000_000_000, 'B'],
    [1_000_000, 'M'],
    [1_000, 'k'],
  ];
  for (const [size, suffix] of units) {
    if (rupees >= size) {
      const value = rupees / size;
      const decimals = value >= 100 ? 0 : value >= 10 ? 1 : 2;
      const text = Number(value.toFixed(decimals)).toString();
      return `${sign}Rs ${text}${suffix}`;
    }
  }
  return `${sign}Rs ${GROUPING.format(Math.round(rupees))}`;
}
