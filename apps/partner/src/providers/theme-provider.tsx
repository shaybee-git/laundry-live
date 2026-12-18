import { themeCssVariables } from '@dhulai/tokens';
import { useTheme } from '@dhulai/ui';
import { colorScheme as nativewindScheme, vars } from 'nativewind';
import { type ReactNode, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

export { type ThemePreference, useTheme } from '@dhulai/ui';

/**
 * Keeps NativeWind classes (`text-ink`, `bg-card`, `dark:`) in step with the
 * UI kit's theme. The kit's ThemeProvider owns the choice and persists it;
 * this only applies the matching `--dh-*` variables to the tree.
 */
export function NativeWindTheme({ children }: { children: ReactNode }) {
  const { scheme } = useTheme();
  useEffect(() => {
    nativewindScheme.set(scheme);
  }, [scheme]);
  const variables = useMemo(() => vars(themeCssVariables(scheme)), [scheme]);
  return <View style={[styles.root, variables]}>{children}</View>;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
