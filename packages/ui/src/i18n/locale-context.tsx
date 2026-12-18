import './intl-polyfills';
import {
  DEFAULT_LOCALE,
  FORMATS,
  type Locale,
  MESSAGES,
  TIME_ZONE,
  directionOf,
  isLocale,
  matchLocale,
} from '@dhulai/i18n';
import { getLocales } from 'expo-localization';
import { type ReactNode, createContext, use, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { IntlProvider } from 'use-intl';
// Type-only: brings in the message-key typing for every app that uses the kit.
import type {} from './use-intl';
import { PREFERENCE_KEYS, readPreference, writePreference } from '../lib/preferences';

interface LocaleContextValue {
  readonly locale: Locale;
  readonly direction: 'ltr' | 'rtl';
  readonly setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function initialLocale(): Locale {
  const stored = readPreference(PREFERENCE_KEYS.locale);
  if (isLocale(stored)) return stored;
  return matchLocale(getLocales().map((entry) => entry.languageTag));
}

export interface LocaleProviderProps {
  children: ReactNode;
  /** Overrides the stored or device locale (Storybook, tests). */
  initial?: Locale;
}

/**
 * English / Urdu strings (use-intl) and layout direction. Urdu mirrors the
 * layout immediately through Yoga's `direction` style, without the app restart
 * that `I18nManager.forceRTL` needs.
 */
export function LocaleProvider({ children, initial }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(() => initial ?? initialLocale());
  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writePreference(PREFERENCE_KEYS.locale, next);
  }, []);
  const direction = directionOf(locale);
  const value = useMemo(() => ({ locale, direction, setLocale }), [locale, direction, setLocale]);

  return (
    <LocaleContext value={value}>
      <IntlProvider
        locale={locale}
        messages={MESSAGES[locale]}
        timeZone={TIME_ZONE}
        formats={FORMATS}
      >
        <View style={[styles.fill, { direction }]}>{children}</View>
      </IntlProvider>
    </LocaleContext>
  );
}

/** Current locale and direction. Outside a provider this is English, left-to-right. */
export function useLocale(): LocaleContextValue {
  return use(LocaleContext) ?? FALLBACK;
}

const FALLBACK: LocaleContextValue = {
  locale: DEFAULT_LOCALE,
  direction: 'ltr',
  setLocale: () => {
    throw new Error('setLocale needs <LocaleProvider>');
  },
};

const styles = StyleSheet.create({ fill: { flex: 1 } });
