import { en, type Messages, type PartialMessages } from './messages/en';
import { ur } from './messages/ur';

export const LOCALES = ['en', 'ur'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Every Dhulai date and time is shown in Pakistan time. */
export const TIME_ZONE = 'Asia/Karachi';

type Tree = { readonly [key: string]: string | Tree | undefined };

/** Fills every key a translation is missing with the English text. */
function withFallback(base: Messages, partial: PartialMessages): Messages {
  const merge = (from: Tree, over: Tree | undefined): Tree =>
    Object.fromEntries(
      Object.entries(from).map(([key, value]): [string, string | Tree] => {
        const own = over?.[key];
        if (typeof value === 'string') return [key, typeof own === 'string' ? own : value];
        return [key, merge(value ?? {}, typeof own === 'object' ? own : undefined)];
      }),
    );
  // The merge walks the English tree, so the result has exactly its shape.
  return merge(base, partial) as unknown as Messages;
}

export const MESSAGES: Readonly<Record<Locale, Messages>> = { en, ur: withFallback(en, ur) };

/** The Urdu strings as written, without the English fallback (for tests). */
export const URDU_TRANSLATIONS: PartialMessages = ur;

const RTL_LOCALES: ReadonlySet<Locale> = new Set<Locale>(['ur']);

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value);

/** Writing direction for a locale. Urdu is right-to-left. */
export const directionOf = (locale: Locale): 'ltr' | 'rtl' =>
  RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';

/**
 * Picks a supported locale from the device or browser preference list
 * (e.g. `['ur-PK', 'en-GB']`), falling back to English.
 */
export function matchLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split(/[-_]/)[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}
