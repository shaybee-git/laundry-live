/**
 * Raw colour values from the design (master prompt §4 and the prototype's
 * "Blue glass v3" theme). Components should use the semantic theme colours in
 * `themes.ts`; these raw values exist so the themes, icons and brand assets
 * share one source.
 */
export const BRAND = {
  electricBlue: '#315CF5',
  electricBlueDark: '#4C74FF',
  navy: '#172554',
  deepNavy: '#0B1533',
  iceBlue: '#EAF1FF',
  white: '#FFFFFF',
  slate: '#64748B',
} as const;

/** Status colours. Always shown with a dot and a label, never colour alone. */
export const STATUS = {
  success: { base: '#16A34A', bg: '#DCF5E6' },
  warning: { base: '#D97706', bg: '#FEF3C7' },
  danger: { base: '#DC2626', bg: '#FEE2E2' },
  info: { base: '#0EA5E9', bg: '#E0F2FE' },
} as const;

/** Gradient stops used by the primary button, selected chips and the app icon. */
export const GRADIENTS = {
  primary: ['#4A72FF', '#2448D8'],
  appIcon: ['#4A72FF', '#2448D8'],
  darkScreen: ['#13204A', '#070F26'],
} as const;

/** Drifting background light blobs (16 s loop; static with Reduce Motion). */
export const AMBIENT_BLOBS = {
  light: [
    { color: '#315CF5', opacity: 0.55 },
    { color: '#7FA8FF', opacity: 0.7 },
    { color: '#7DD3FC', opacity: 0.45 },
  ],
  dark: [
    { color: '#315CF5', opacity: 0.6 },
    { color: '#1E3A8A', opacity: 0.9 },
    { color: '#0EA5E9', opacity: 0.28 },
  ],
} as const;
