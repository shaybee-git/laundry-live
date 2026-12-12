import { describe, expect, it } from 'vitest';
import { isValidCnic, maskCnic, normalizeCnic } from './cnic';

describe('CNIC', () => {
  it('accepts formatted and plain 13-digit numbers', () => {
    expect(normalizeCnic('35202-1234567-1')).toBe('35202-1234567-1');
    expect(normalizeCnic('3520212345671')).toBe('35202-1234567-1');
    expect(normalizeCnic(' 35202 1234567 1 ')).toBe('35202-1234567-1');
  });

  it.each(['', '35202-123456-71', '3520212345', '35202-1234567-12', 'ABCDE-1234567-1'])(
    'rejects %s',
    (input) => {
      expect(isValidCnic(input)).toBe(false);
    },
  );

  it('masks as in the security standard', () => {
    expect(maskCnic('35202-1234567-1')).toBe('35202-*****67-1');
    expect(() => maskCnic('123')).toThrow(RangeError);
  });
});
