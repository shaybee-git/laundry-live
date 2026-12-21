import type { FONT_FAMILIES } from './typography';

/**
 * React Native cannot pick a weight from one custom font family on Android,
 * so every weight is registered as its own font face. Apps load these names
 * with expo-font; NativeWind classes such as `font-display-bold` use them.
 */
export const NATIVE_FONT_FACES = {
  display: {
    400: 'Outfit-Regular',
    500: 'Outfit-Medium',
    600: 'Outfit-SemiBold',
    700: 'Outfit-Bold',
    800: 'Outfit-ExtraBold',
  },
  body: {
    400: 'Inter-Regular',
    500: 'Inter-Medium',
    600: 'Inter-SemiBold',
    700: 'Inter-Bold',
  },
  urdu: {
    400: 'NotoNastaliqUrdu-Regular',
    700: 'NotoNastaliqUrdu-Bold',
  },
} as const satisfies Record<keyof typeof FONT_FAMILIES, Record<number, string>>;

const WEIGHT_SUFFIX: Record<number, string> = {
  400: '',
  500: '-medium',
  600: '-semibold',
  700: '-bold',
  800: '-extrabold',
};

/** `{ display: ['Outfit-Regular'], 'display-bold': ['Outfit-Bold'], … }` for Tailwind `fontFamily`. */
export function nativeFontFamilyClasses(): Record<string, [string]> {
  const classes: Record<string, [string]> = {};
  for (const [family, faces] of Object.entries(NATIVE_FONT_FACES)) {
    for (const [weight, face] of Object.entries(faces)) {
      classes[`${family}${WEIGHT_SUFFIX[Number(weight)] ?? ''}`] = [face];
    }
  }
  return classes;
}
