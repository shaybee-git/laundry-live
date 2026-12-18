import { Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { env } from '@/lib/env';
import { useTheme } from '@/providers/theme-provider';
import splashDark from '../../../../assets/images/splash-icon-dark.png';
import splashLight from '../../../../assets/images/splash-icon.png';
import { KitLink } from '../components/kit-link';
import { ThemeSwitcher } from '../components/theme-switcher';

const SPLASH = { light: splashLight, dark: splashDark } as const;

/**
 * Phase 1 check screen: proves fonts, theme tokens and env validation work in
 * this app. The real screens arrive in Phase 4.
 */
export function PlaceholderScreen() {
  const { scheme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 justify-center gap-6 px-gutter"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <Image source={SPLASH[scheme]} accessibilityIgnoresInvertColors className="h-20 w-20" />
      <View className="gap-1">
        <Text accessibilityRole="header" className="font-display-bold text-title text-ink">
          Dhulai Partner
        </Text>
        <Text className="font-body text-body text-muted">Riders and laundry partners</Text>
        <Text className="font-urdu text-heading text-ink" style={{ writingDirection: 'rtl' }}>
          اردو
        </Text>
      </View>
      <View className="gap-2 rounded-card border border-rim bg-card p-4">
        <Text className="font-display-semibold text-label text-ink">Appearance</Text>
        <ThemeSwitcher />
      </View>
      <KitLink />
      <Text className="font-body-medium text-caption text-muted">
        {env.appEnv} · {scheme}
      </Text>
    </View>
  );
}
