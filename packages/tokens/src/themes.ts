/**
 * Semantic colours per theme. Values come from the prototype's `.kg` (light)
 * and `.kd` (dark) classes. Each key becomes a CSS variable `--dh-<key>` that
 * NativeWind (via `vars()`) and Tailwind 4 (via `css/theme.css`) both read, so
 * switching theme only swaps variable values.
 */
export const THEME_NAMES = ['light', 'dark'] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const SEMANTIC_COLOR_KEYS = [
  'field',
  'ink',
  'muted',
  'card',
  'rim',
  'soft',
  'sheet',
  'primary',
  'on-primary',
  'tint-1',
  'tint-2',
  'tint-3',
  'sky',
  'indigo',
  'success-bg',
  'success-fg',
  'warning-bg',
  'warning-fg',
  'danger-bg',
  'danger-fg',
  'info-bg',
  'info-fg',
] as const;
export type SemanticColorKey = (typeof SEMANTIC_COLOR_KEYS)[number];

export type ThemeColors = Readonly<Record<SemanticColorKey, string>>;

export const THEMES: Readonly<Record<ThemeName, ThemeColors>> = {
  light: {
    field: '#EAF1FF',
    ink: '#0F1A3D',
    muted: '#5A6A82',
    card: 'rgba(255,255,255,0.52)',
    rim: 'rgba(255,255,255,0.7)',
    soft: 'rgba(255,255,255,0.42)',
    sheet: 'rgba(248,250,255,0.72)',
    primary: '#315CF5',
    'on-primary': '#FFFFFF',
    'tint-1': 'rgba(49,92,245,0.12)',
    'tint-2': 'rgba(14,165,233,0.12)',
    'tint-3': 'rgba(99,102,241,0.12)',
    sky: '#0369A1',
    indigo: '#4338CA',
    'success-bg': '#DCF5E6',
    'success-fg': '#166534',
    'warning-bg': '#FEF3C7',
    'warning-fg': '#92400E',
    'danger-bg': '#FEE2E2',
    'danger-fg': '#B91C1C',
    'info-bg': '#E0F2FE',
    'info-fg': '#0369A1',
  },
  dark: {
    field: '#0B1533',
    ink: '#EEF3FF',
    muted: '#9FB0D3',
    card: 'rgba(255,255,255,0.07)',
    rim: 'rgba(255,255,255,0.12)',
    soft: 'rgba(255,255,255,0.06)',
    sheet: 'rgba(16,28,66,0.74)',
    primary: '#4C74FF',
    'on-primary': '#FFFFFF',
    'tint-1': 'rgba(76,116,255,0.2)',
    'tint-2': 'rgba(56,189,248,0.16)',
    'tint-3': 'rgba(129,140,248,0.18)',
    sky: '#7DD3FC',
    indigo: '#A5B4FC',
    'success-bg': 'rgba(34,197,94,0.15)',
    'success-fg': '#86EFAC',
    'warning-bg': 'rgba(245,158,11,0.16)',
    'warning-fg': '#FCD34D',
    'danger-bg': 'rgba(239,68,68,0.16)',
    'danger-fg': '#FCA5A5',
    'info-bg': 'rgba(56,189,248,0.16)',
    'info-fg': '#7DD3FC',
  },
};

/** CSS variable name for a semantic colour, e.g. `--dh-field`. */
export const cssVarName = (key: SemanticColorKey): `--dh-${SemanticColorKey}` => `--dh-${key}`;

/** `{ '--dh-field': '#EAF1FF', … }` for one theme. */
export function themeCssVariables(theme: ThemeName): Record<string, string> {
  const colors = THEMES[theme];
  return Object.fromEntries(SEMANTIC_COLOR_KEYS.map((key) => [cssVarName(key), colors[key]]));
}

/** `{ field: 'var(--dh-field)', … }`: Tailwind colour map that follows the active theme. */
export function semanticColorVars(): Record<SemanticColorKey, string> {
  return Object.fromEntries(
    SEMANTIC_COLOR_KEYS.map((key) => [key, `var(${cssVarName(key)})`]),
  ) as Record<SemanticColorKey, string>;
}
