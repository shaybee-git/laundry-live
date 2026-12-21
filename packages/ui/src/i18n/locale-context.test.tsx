import { render, screen } from '@testing-library/react-native';
import * as Localization from 'expo-localization';
import { StyleSheet, type ViewStyle } from 'react-native';
import { Text } from '../components/text';
import { renderWithKit } from '../test/render';
import { ThemeProvider } from '../theme/theme-provider';
import { LocaleProvider, useLocale } from './locale-context';

function Probe() {
  const { locale, direction } = useLocale();
  return <Text testID="probe">{`${locale}:${direction}`}</Text>;
}

/** The root view LocaleProvider lays the app out in. */
function directionRoot(): ViewStyle | undefined {
  const styleOf = (style: unknown): ViewStyle | undefined =>
    StyleSheet.flatten(style as ViewStyle) ?? undefined;
  let node = screen.getByTestId('probe').parent;
  while (node && styleOf(node.props.style)?.direction === undefined) node = node.parent;
  return styleOf(node?.props.style);
}

describe('LocaleProvider', () => {
  it('lays English out left to right', async () => {
    await renderWithKit(<Probe />, { locale: 'en' });
    expect(screen.getByText('en:ltr')).toBeOnTheScreen();
    expect(directionRoot()?.direction).toBe('ltr');
  });

  it('mirrors the layout for Urdu without restarting the app', async () => {
    await renderWithKit(<Probe />, { locale: 'ur' });
    expect(screen.getByText('ur:rtl')).toBeOnTheScreen();
    expect(directionRoot()?.direction).toBe('rtl');
  });

  it('stays in English on an Urdu phone while Urdu is switched off', async () => {
    jest
      .spyOn(Localization, 'getLocales')
      // Only the language tag is read; the rest of the device locale is irrelevant here.
      .mockReturnValue([{ languageTag: 'ur-PK', languageCode: 'ur' }] as unknown as ReturnType<
        typeof Localization.getLocales
      >);
    await render(
      <ThemeProvider initialPreference="light">
        <LocaleProvider>
          <Probe />
        </LocaleProvider>
      </ThemeProvider>,
    );
    expect(screen.getByText('en:ltr')).toBeOnTheScreen();
  });
});
