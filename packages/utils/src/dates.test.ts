import { describe, expect, it } from 'vitest';
import {
  formatKarachiDate,
  formatKarachiTime,
  karachiDayKey,
  karachiParts,
  startOfKarachiDay,
} from './dates';

// 2026-12-12 15:00 UTC is Saturday 12 Dec, 8 pm in Karachi (UTC+5).
const SAT_8PM = new Date('2026-12-12T15:00:00Z');

describe('Asia/Karachi dates', () => {
  it('reads wall-clock parts in Karachi', () => {
    expect(karachiParts(SAT_8PM)).toMatchObject({ year: 2026, month: 12, day: 12, hour: 20 });
  });

  it('formats dates like the design', () => {
    expect(formatKarachiDate(SAT_8PM)).toBe('Sat 12 Dec');
    expect(formatKarachiDate(SAT_8PM, 'long')).toBe('Saturday, 12 Dec');
  });

  it('formats times like the design', () => {
    expect(formatKarachiTime(SAT_8PM)).toBe('8 pm');
    expect(formatKarachiTime(new Date('2026-12-12T09:14:00Z'))).toBe('2:14 pm');
    expect(formatKarachiTime(new Date('2026-12-12T19:00:00Z'))).toBe('12 am');
    expect(formatKarachiTime(new Date('2026-12-12T07:00:00Z'))).toBe('12 pm');
  });

  it('uses the Karachi calendar day, not the UTC one', () => {
    const lateUtc = new Date('2026-12-12T20:30:00Z'); // 01:30 on 13 Dec in Karachi
    expect(karachiDayKey(lateUtc)).toBe('2026-12-13');
    expect(startOfKarachiDay(lateUtc).toISOString()).toBe('2026-12-12T19:00:00.000Z');
  });

  it('rejects invalid dates', () => {
    expect(() => formatKarachiDate(new Date('nope'))).toThrow(RangeError);
  });
});
