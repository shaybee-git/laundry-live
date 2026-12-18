import {
  FlyToBasketProvider,
  GlassBackdrop,
  GlassProvider,
  LocaleProvider,
  ThemeProvider,
  ToastProvider,
} from '@dhulai/ui';
import { type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NativeWindTheme } from './theme-provider';

/**
 * Every app-wide provider, in one place. The glass backdrop sits behind the
 * whole app (and is what Android glass blurs); the locale view sets the
 * reading direction, so Urdu mirrors the layout without a restart.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <GlassProvider>
            <GlassBackdrop />
            <LocaleProvider>
              <NativeWindTheme>
                <ToastProvider>
                  <FlyToBasketProvider>{children}</FlyToBasketProvider>
                </ToastProvider>
              </NativeWindTheme>
            </LocaleProvider>
          </GlassProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
