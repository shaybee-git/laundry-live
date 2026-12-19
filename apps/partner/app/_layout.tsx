import '../src/global.css';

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
        {/* Transparent so the glass backdrop shows through. */}
        <Stack
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}
        >
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(rider)" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="(vendor)" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="application" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="navigate/[id]" options={{ animation: 'fade' }} />
        </Stack>
      </ThemeProvider>
    </AppProviders>
  );
}
