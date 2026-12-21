/**
 * Type: Outfit (display, numbers, buttons) + Inter (body); Noto Nastaliq Urdu
 * for Urdu at ~1.15× size, right-to-left. Line heights and tracking follow the
 * prototype's `.h1/.h2/.h3/.lt/.b2` classes.
 */
export const FONT_FAMILIES = {
  display: 'Outfit',
  body: 'Inter',
  urdu: 'Noto Nastaliq Urdu',
} as const;

/** Weights the apps load (the prototype loads Outfit 400–800 and Inter 400–700). */
export const FONT_WEIGHTS = {
  display: [400, 500, 600, 700, 800],
  body: [400, 500, 600, 700],
  urdu: [400, 700],
} as const;

export type TypeRole = 'display' | 'title' | 'heading' | 'label' | 'body' | 'caption';

export interface TypeStyle {
  readonly family: keyof typeof FONT_FAMILIES;
  readonly size: number;
  readonly weight: 400 | 500 | 600 | 700;
  /** Multiplier of `size`. */
  readonly lineHeight: number;
  /** In em. */
  readonly letterSpacing: number;
}

export const TYPE_SCALE: Readonly<Record<TypeRole, TypeStyle>> = {
  display: { family: 'display', size: 44, weight: 700, lineHeight: 1.1, letterSpacing: -0.02 },
  title: { family: 'display', size: 34, weight: 700, lineHeight: 1.08, letterSpacing: -0.02 },
  heading: { family: 'display', size: 21, weight: 600, lineHeight: 1.2, letterSpacing: -0.01 },
  label: { family: 'display', size: 17, weight: 600, lineHeight: 1.3, letterSpacing: 0 },
  body: { family: 'body', size: 15, weight: 400, lineHeight: 1.45, letterSpacing: 0 },
  caption: { family: 'body', size: 13, weight: 500, lineHeight: 1.4, letterSpacing: 0 },
};

/** Urdu text is set ~1.15× larger than the Latin equivalent. */
export const URDU_SIZE_FACTOR = 1.15;

/** Pixel line height for a role (rounded, as React Native needs absolute values). */
export const lineHeightPx = (role: TypeRole): number =>
  Math.round(TYPE_SCALE[role].size * TYPE_SCALE[role].lineHeight);
