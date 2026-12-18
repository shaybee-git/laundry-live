import { type Locale } from '@dhulai/i18n';
import { render, type RenderOptions } from '@testing-library/react-native';
import { type ReactElement, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GlassProvider } from '../glass/glass-context';
import { LocaleProvider } from '../i18n/locale-context';
import { ThemeProvider } from '../theme/theme-provider';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

/** Renders a kit component inside the providers it needs, in the given language. */
export function renderWithKit(
  ui: ReactElement,
  { locale = 'en', ...options }: { locale?: Locale } & RenderOptions = {},
) {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <SafeAreaProvider initialMetrics={METRICS}>
      <ThemeProvider initialPreference="light">
        <GlassProvider quality="reduced">
          <LocaleProvider initial={locale}>{children}</LocaleProvider>
        </GlassProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
  return render(ui, { wrapper: Wrapper, ...options });
}
