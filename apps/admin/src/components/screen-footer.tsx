import { useTheme } from '@dhulai/ui';
import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Fade from the page into the footer, as the prototype's `.ft` does per theme. */
const FADE = {
  light: 'linear-gradient(180deg, rgba(234,241,255,0) 0px, rgba(234,241,255,0.94) 26px)',
  dark: 'linear-gradient(180deg, rgba(11,21,51,0) 0px, rgba(11,21,51,0.92) 26px)',
} as const;

/** Fixed bottom bar for totals and the screen's main button (prototype `.ft`). */
export function ScreenFooter({
  children,
  transparent = false,
}: {
  children: ReactNode;
  transparent?: boolean;
}) {
  const { scheme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.footer,
        { paddingBottom: Math.max(34, insets.bottom + 16) },
        transparent ? null : { backgroundImage: FADE[scheme] },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 16,
    paddingHorizontal: 20,
    gap: 10,
  },
});
