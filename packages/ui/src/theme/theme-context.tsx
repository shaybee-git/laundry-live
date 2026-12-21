import {
  COMPONENT_TOKENS,
  type ComponentTokens,
  THEMES,
  type ThemeColors,
  type ThemeName,
} from '@dhulai/tokens';
import { createContext, use } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system'];

export interface ThemeContextValue {
  /** What the user picked. */
  readonly preference: ThemePreference;
  /** The theme in effect after resolving "system". */
  readonly scheme: ThemeName;
  /** Semantic colours (`field`, `ink`, `primary`…). */
  readonly colors: ThemeColors;
  /** Component recipe (`tab-bar-fill`, `card-shadow`…). */
  readonly c: ComponentTokens;
  readonly setPreference: (preference: ThemePreference) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export const isThemePreference = (value: unknown): value is ThemePreference =>
  value === 'light' || value === 'dark' || value === 'system';

export function themeValue(
  preference: ThemePreference,
  scheme: ThemeName,
  setPreference: (preference: ThemePreference) => void,
): ThemeContextValue {
  return {
    preference,
    scheme,
    colors: THEMES[scheme],
    c: COMPONENT_TOKENS[scheme],
    setPreference,
  };
}

/** Theme colours and the Light / Dark / System preference. */
export function useTheme(): ThemeContextValue {
  const context = use(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside <ThemeProvider>');
  return context;
}
