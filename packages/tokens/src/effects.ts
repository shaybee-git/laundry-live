import type { ThemeName } from './themes';

/**
 * Glass recipe (master prompt §4). Blur values are in px (web) and map to
 * `expo-blur` intensity on mobile. `boxShadow` strings use CSS syntax, which
 * React Native supports through the `boxShadow` style prop.
 */
export const GLASS = {
  card: { blur: 24, saturate: 1.7 },
  sheet: { blur: 30, saturate: 1.8 },
  tabBar: { blur: 26, saturate: 1.7 },
} as const;

export const SHADOWS: Readonly<Record<ThemeName, Readonly<Record<string, string>>>> = {
  light: {
    card: 'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(255,255,255,0.25), 0 12px 32px rgba(23,37,84,0.09)',
    sheet: 'inset 0 1px 0 #FFFFFF, 0 30px 80px rgba(0,0,0,0.25)',
    primaryButton:
      'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 0 1px rgba(255,255,255,0.18), 0 14px 30px rgba(49,92,245,0.38)',
    chipSelected: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 16px rgba(49,92,245,0.3)',
    appIcon: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 20px 40px rgba(49,92,245,0.35)',
  },
  dark: {
    card: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 14px 34px rgba(0,0,0,0.35)',
    sheet: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 30px 80px rgba(0,0,0,0.5)',
    primaryButton:
      'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 0 1px rgba(255,255,255,0.18), 0 14px 30px rgba(49,92,245,0.38)',
    chipSelected: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 16px rgba(49,92,245,0.3)',
    appIcon: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 20px 40px rgba(49,92,245,0.35)',
  },
};
