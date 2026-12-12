/** Corner radius: chips 10, inputs 16, cards 24, sheets 32–40. */
export const RADIUS = {
  chip: 10,
  input: 16,
  card: 24,
  sheet: 32,
  sheetLarge: 40,
  pill: 999,
} as const;

/** Spacing is on a 4-pt grid. */
export const SPACING_UNIT = 4;

/** Horizontal padding between the screen edge and content. */
export const SCREEN_GUTTER = 20;

/** Minimum touch target (master prompt §0, rule 8). */
export const MIN_TOUCH_TARGET = 44;

/** `space(4)` → 16. */
export const space = (steps: number): number => steps * SPACING_UNIT;
