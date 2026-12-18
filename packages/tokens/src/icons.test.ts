import { describe, expect, it } from 'vitest';
import { DIRECTIONAL_ICONS, ICONS, ICON_NAMES } from './icons';

describe('icons', () => {
  it('has the full prototype set', () => {
    expect(ICON_NAMES).toHaveLength(68);
    for (const name of ['home', 'bag', 'hanger', 'moon', 'sun', 'store', 'trash2'] as const) {
      expect(ICONS[name].length).toBeGreaterThan(0);
    }
  });

  it('only flips icons that exist', () => {
    for (const name of DIRECTIONAL_ICONS) expect(ICON_NAMES).toContain(name);
  });
});
