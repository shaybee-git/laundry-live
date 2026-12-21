import { Icon, Text, useTheme } from '@dhulai/ui';
import { useNetworkState } from 'expo-network';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';

/** Shown while the phone has no connection; cached screens stay readable. */
export function OfflineBanner() {
  const t = useTranslations();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const network = useNetworkState();
  if (network.isConnected !== false) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.banner, { top: insets.top + 4, backgroundColor: colors['warning-bg'] }]}
    >
      <Icon name="globe" size="s" color={colors['warning-fg']} />
      <Text variant="caption" weight={600} tone={colors['warning-fg']}>
        {t('app.offline')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 32,
    paddingHorizontal: 14,
    borderRadius: 999,
    zIndex: 50,
  },
});
