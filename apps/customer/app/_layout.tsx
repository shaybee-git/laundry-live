import '../src/global.css';

import { ScreenBackdrop } from '@dhulai/ui';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { AppProviders } from '@/providers/app-providers';

void SplashScreen.preventAutoHideAsync();

/**
 * React Navigation paints its own background (#F2F2F2 by default) over the
 * glass backdrop; a transparent theme lets the ice-blue or navy field show.
 */
const NAVIGATION_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: 'transparent', card: 'transparent' },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError) console.warn('Fonts failed to load; using system fonts.', fontError);
    if (ready) void SplashScreen.hideAsync();
  }, [ready, fontError]);

  if (!ready) return null;

  return (
    <AppProviders>
      <ThemeProvider value={NAVIGATION_THEME}>
        {/* Every screen paints its own backdrop, so a screen sliding in is solid
            and the one below never shows through it during the transition. */}
        <Stack
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}
          screenLayout={({ children }) => <ScreenBackdrop>{children}</ScreenBackdrop>}
        >
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen
            name="order-placed/[id]"
            options={{ animation: 'fade', gestureEnabled: false }}
          />
          <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
        </Stack>
      </ThemeProvider>
    </AppProviders>
  );
}
