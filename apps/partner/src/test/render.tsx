import { ApiProvider } from '@dhulai/api-client';
import { resetMockState, setMockOptions } from '@dhulai/mocks';
import {
  FlyToBasketProvider,
  GlassProvider,
  LocaleProvider,
  ThemeProvider,
  ToastProvider,
} from '@dhulai/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configure, render, type RenderOptions } from '@testing-library/react-native';
import { type ReactElement, type ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { api } from '@/lib/api';

// Screens wait for the in-app mock API; give findBy/waitFor room on a busy machine.
configure({ asyncUtilTimeout: 5000 });

const clients = new Set<QueryClient>();
afterEach(() => {
  clients.forEach((client) => client.clear());
  clients.clear();
});

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

/**
 * Renders a partner screen with the app's providers and the in-app mock API,
 * starting from the seeded data. `signedIn` is what the API client is told;
 * the session store itself is set by the test where it matters.
 */
export async function renderScreen(
  ui: ReactElement,
  { signedIn = true, ...options }: { signedIn?: boolean } & RenderOptions = {},
) {
  resetMockState();
  // No simulated network delay in tests.
  setMockOptions({ latency: { min: 0, max: 0 }, failureRate: 0 });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
  clients.add(queryClient);
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={METRICS}>
        <QueryClientProvider client={queryClient}>
          <ApiProvider client={api} signedIn={signedIn}>
            <ThemeProvider initialPreference="light">
              <GlassProvider quality="reduced">
                <LocaleProvider initial="en">
                  <ToastProvider>
                    <FlyToBasketProvider>{children}</FlyToBasketProvider>
                  </ToastProvider>
                </LocaleProvider>
              </GlassProvider>
            </ThemeProvider>
          </ApiProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
  const result = await render(ui, { wrapper: Wrapper, ...options });
  return { queryClient, ...result };
}
