import type { Config } from 'tailwindcss';
import {
  BRAND,
  RADIUS,
  SCREEN_GUTTER,
  STATUS,
  TYPE_SCALE,
  lineHeightPx,
  nativeFontFamilyClasses,
  semanticColorVars,
  type TypeRole,
} from '@dhulai/tokens';

const kebab = (value: string): string => value.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

type FontSizeEntry = [string, { lineHeight: string; letterSpacing: string }];

const fontSize: Record<string, FontSizeEntry> = Object.fromEntries(
  (Object.keys(TYPE_SCALE) as TypeRole[]).map((role): [string, FontSizeEntry] => {
    const style = TYPE_SCALE[role];
    return [
      role,
      [
        `${style.size}px`,
        {
          lineHeight: `${lineHeightPx(role)}px`,
          // React Native letter spacing is in px, not em.
          letterSpacing: `${Math.round(style.letterSpacing * style.size * 100) / 100}px`,
        },
      ],
    ];
  }),
);

/**
 * Tailwind 3 preset for NativeWind (mobile apps). Semantic colours resolve to
 * `--dh-*` variables that the root layout sets with NativeWind's `vars()` for
 * the active theme.
 */
const nativePreset = {
  content: [],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ...semanticColorVars(),
        ...Object.fromEntries(Object.entries(BRAND).map(([k, v]) => [kebab(k), v])),
        ...Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [k, v.base])),
      },
      fontFamily: nativeFontFamilyClasses(),
      fontSize,
      borderRadius: Object.fromEntries(
        Object.entries(RADIUS).map(([k, v]) => [kebab(k), `${v}px`]),
      ),
      spacing: { gutter: `${SCREEN_GUTTER}px` },
    },
  },
} satisfies Config;

export default nativePreset;
