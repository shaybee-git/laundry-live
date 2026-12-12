import { THEMES, type ThemeColors, type ThemeName, themeCssVariables } from '@dhulai/tokens';
import { StatusBar } from 'expo-status-bar';
import { colorScheme as nativewindScheme, useColorScheme, vars } from 'nativewind';
import { createContext, type ReactNode, use, useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  /** What the user picked. */
  preference: ThemePreference;
  /** The theme in effect after resolving "system". */
  scheme: ThemeName;
  colors: ThemeColors;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Applies the light or dark token variables (`--dh-*`) to the whole tree so
 * NativeWind classes like `bg-field` and `text-ink` follow the theme.
 * Persisting the preference per device arrives with local storage in Phase 2.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { colorScheme } = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const scheme: ThemeName = colorScheme === 'dark' ? 'dark' : 'light';

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    nativewindScheme.set(next);
  }, []);

  const value = useMemo(
    () => ({ preference, scheme, colors: THEMES[scheme], setPreference }),
    [preference, scheme, setPreference],
  );
  const themeVariables = useMemo(() => vars(themeCssVariables(scheme)), [scheme]);

  return (
    <ThemeContext value={value}>
      <View style={themeVariables} className="flex-1 bg-field">
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
      </View>
    </ThemeContext>
  );
}

export function useTheme(): ThemeContextValue {
  const context = use(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside <ThemeProvider>');
  return context;
}
