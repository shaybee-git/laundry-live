import { BRAND, RADIUS, SEMANTIC_COLOR_KEYS } from '@dhulai/tokens';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { env } from '@/lib/env';
import { useTheme } from '@/providers/theme-provider';
import { ColorSwatch } from '../components/color-swatch';
import { KitLink } from '../components/kit-link';
import { MockApiPanel } from '../components/mock-api-panel';
import { StatusPills } from '../components/status-pills';
import { ThemeSwitcher } from '../components/theme-switcher';
import { TokenSection } from '../components/token-section';
import { TypeScale } from '../components/type-scale';

const RADIUS_SAMPLES = [
  { name: 'chip', className: 'rounded-chip', value: RADIUS.chip },
  { name: 'input', className: 'rounded-input', value: RADIUS.input },
  { name: 'card', className: 'rounded-card', value: RADIUS.card },
  { name: 'sheet', className: 'rounded-sheet', value: RADIUS.sheet },
] as const;

/**
 * Phase 1 check screen: shows every design token in the active theme so light
 * and dark can be compared on a device. Replaced by real screens in Phase 3.
 */
export function TokenPreviewScreen() {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="gap-4 px-gutter"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }}
    >
      <View className="gap-1">
        <Text className="font-body-medium text-caption text-muted">
          Dhulai · {env.appEnv} · {scheme}
        </Text>
        <Text accessibilityRole="header" className="font-display-bold text-title text-ink">
          Design tokens
        </Text>
      </View>

      <ThemeSwitcher />
      <KitLink />
      <MockApiPanel />

      <TokenSection title="Brand">
        <View className="flex-row flex-wrap gap-3">
          {Object.entries(BRAND).map(([name, value]) => (
            <ColorSwatch key={name} name={name} value={value} />
          ))}
        </View>
      </TokenSection>

      <TokenSection title={`Theme colours (${scheme})`}>
        <View className="flex-row flex-wrap gap-3">
          {SEMANTIC_COLOR_KEYS.map((key) => (
            <ColorSwatch key={key} name={key} value={colors[key]} />
          ))}
        </View>
      </TokenSection>

      <TokenSection title="Status">
        <StatusPills />
      </TokenSection>

      <TokenSection title="Type">
        <TypeScale />
      </TokenSection>

      <TokenSection title="Radius">
        <View className="flex-row gap-3">
          {RADIUS_SAMPLES.map((sample) => (
            <View key={sample.name} className="flex-1 items-center gap-1">
              <View className={`h-14 w-full border border-rim bg-tint-1 ${sample.className}`} />
              <Text className="font-body text-caption text-muted">
                {sample.name} {sample.value}
              </Text>
            </View>
          ))}
        </View>
      </TokenSection>
    </ScrollView>
  );
}
