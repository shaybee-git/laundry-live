import { GLASS } from '@dhulai/tokens';

/**
 * Surface levels from the glass recipe. `blur` is the CSS blur radius in px;
 * `intensity` is its expo-blur equivalent (0–100), tuned by eye against the
 * prototype on an iPhone simulator.
 */
export const GLASS_LEVELS = {
  control: { blur: 20, intensity: 60, androidBlur: false },
  card: { blur: GLASS.card.blur, intensity: 70, androidBlur: false },
  bar: { blur: GLASS.tabBar.blur, intensity: 80, androidBlur: true },
  sheet: { blur: GLASS.sheet.blur, intensity: 90, androidBlur: true },
} as const;
export type GlassLevel = keyof typeof GLASS_LEVELS;
