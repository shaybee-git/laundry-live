import { describe, expect, it } from 'vitest';
import { nativeFontFamilyClasses } from './native-fonts';

describe('nativeFontFamilyClasses', () => {
  it('creates one Tailwind font family per weight', () => {
    const classes = nativeFontFamilyClasses();
    expect(classes.display).toEqual(['Outfit-Regular']);
    expect(classes['display-bold']).toEqual(['Outfit-Bold']);
    expect(classes['body-medium']).toEqual(['Inter-Medium']);
    expect(classes['urdu-bold']).toEqual(['NotoNastaliqUrdu-Bold']);
  });
});
