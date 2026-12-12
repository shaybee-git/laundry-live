import { describe, expect, it } from 'vitest';
import {
  formatPKR,
  formatPKRCompact,
  paisaToRupees,
  percentOfPaisa,
  rupeesToPaisa,
  sumPaisa,
} from './money';

describe('money', () => {
  it('converts rupees to paisa without float drift', () => {
    expect(rupeesToPaisa(1250)).toBe(125_000);
    expect(rupeesToPaisa(0.1 + 0.2)).toBe(30);
    expect(paisaToRupees(15_050)).toBe(150.5);
  });

  it('rejects fractional paisa and non-finite values', () => {
    expect(() => formatPKR(10.5)).toThrow(RangeError);
    expect(() => rupeesToPaisa(Number.NaN)).toThrow(RangeError);
    expect(() => sumPaisa([1, 0.5])).toThrow(RangeError);
  });

  it('formats PKR as in the design', () => {
    expect(formatPKR(125_000)).toBe('Rs 1,250');
    expect(formatPKR(18_640_000)).toBe('Rs 186,400');
    expect(formatPKR(125_050)).toBe('Rs 1,250.50');
    expect(formatPKR(0)).toBe('Rs 0');
    expect(formatPKR(-15_000)).toBe('-Rs 150');
  });

  it('formats compact amounts for dashboards', () => {
    expect(formatPKRCompact(59_000)).toBe('Rs 590');
    expect(formatPKRCompact(18_640_000)).toBe('Rs 186k');
    expect(formatPKRCompact(18_644_000)).toBe('Rs 186k');
    expect(formatPKRCompact(4_860_000)).toBe('Rs 48.6k');
    expect(formatPKRCompact(123_000_000)).toBe('Rs 1.23M');
  });

  it('sums and takes percentages in paisa', () => {
    expect(sumPaisa([100_000, 15_000, 15_000])).toBe(130_000);
    expect(percentOfPaisa(125_000, 12)).toBe(15_000);
    expect(percentOfPaisa(1_005, 50)).toBe(503);
    expect(percentOfPaisa(-1_005, 50)).toBe(-503);
  });
});
