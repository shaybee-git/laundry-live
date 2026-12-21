import { type ThemeName } from '@dhulai/tokens';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { PREFERENCE_KEYS, readPreference, writePreference } from '../lib/preferences';
import { ThemeContext, type ThemePreference, isThemePreference, themeValue } from './theme-context';

function storedPreference(): ThemePreference {
  const stored = readPreference(PREFERENCE_KEYS.theme);
  return isThemePreference(stored) ? stored : 'system';
}

export interface ThemeProviderProps {
  children: ReactNode;
  /** Overrides the stored preference (Storybook, tests). */
  initialPreference?: ThemePreference;
}

/**
 * Resolves Light / Dark / System into a theme, remembers the choice on this
 * device and exposes colours through `useTheme()`. The visible cross-fade
 * happens in `<GlassBackdrop>`, which animates between the two fields.
 */
export function ThemeProvider({ children, initialPreference }: ThemeProviderProps) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(
    () => initialPreference ?? storedPreference(),
  );
  const scheme: ThemeName =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    writePreference(PREFERENCE_KEYS.theme, next);
  }, []);

  const value = useMemo(
    () => themeValue(preference, scheme, setPreference),
    [preference, scheme, setPreference],
  );

  return (
    <ThemeContext value={value}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext>
  );
}
