import { describe, expect, it } from 'vitest';
import { BRAND } from './colors';
import { SEMANTIC_COLOR_KEYS, THEMES, semanticColorVars, themeCssVariables } from './themes';
import { TYPE_SCALE, lineHeightPx } from './typography';

describe('themes', () => {
  it('defines every semantic colour in both themes', () => {
    for (const theme of Object.values(THEMES)) {
      expect(Object.keys(theme).sort()).toEqual([...SEMANTIC_COLOR_KEYS].sort());
    }
  });

  it('uses the brand field colours from the design', () => {
    expect(THEMES.light.field).toBe(BRAND.iceBlue);
    expect(THEMES.dark.field).toBe(BRAND.deepNavy);
    expect(THEMES.light.primary).toBe(BRAND.electricBlue);
  });

  it('maps semantic colours to CSS variables', () => {
    expect(themeCssVariables('dark')['--dh-ink']).toBe('#EEF3FF');
    expect(semanticColorVars().card).toBe('var(--dh-card)');
  });
});

describe('type scale', () => {
  it('matches the master prompt sizes and weights', () => {
    expect(TYPE_SCALE.display).toMatchObject({ size: 44, weight: 700 });
    expect(TYPE_SCALE.title).toMatchObject({ size: 34, weight: 700 });
    expect(TYPE_SCALE.heading).toMatchObject({ size: 21, weight: 600 });
    expect(TYPE_SCALE.label).toMatchObject({ size: 17, weight: 600 });
    expect(TYPE_SCALE.body).toMatchObject({ size: 15, weight: 400 });
    expect(TYPE_SCALE.caption).toMatchObject({ size: 13, weight: 500 });
  });

  it('rounds line heights to whole pixels', () => {
    expect(lineHeightPx('body')).toBe(22);
    expect(lineHeightPx('display')).toBe(48);
  });
});
