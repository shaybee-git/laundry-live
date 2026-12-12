import { describe, expect, it } from 'vitest';
import { formatPkMobile, isValidPkMobile, normalizePkMobile } from './phone';

describe('Pakistani mobile numbers', () => {
  it.each([
    '03001234567',
    '0300 123 4567',
    '0300-1234567',
    '+92 300 1234567',
    '+923001234567',
    '923001234567',
    '00923001234567',
    '3001234567',
  ])('normalises %s to E.164', (input) => {
    expect(normalizePkMobile(input)).toBe('+923001234567');
  });

  it.each(['', '0423 1234567', '0300123456', '030012345678', '+44 7700 900123', 'abc0300'])(
    'rejects %s',
    (input) => {
      expect(isValidPkMobile(input)).toBe(false);
    },
  );

  it('formats for display', () => {
    expect(formatPkMobile('+923001234567')).toBe('0300 123 4567');
    expect(formatPkMobile('+923001234567', 'international')).toBe('+92 300 123 4567');
    expect(() => formatPkMobile('03001234567')).toThrow(RangeError);
  });
});
