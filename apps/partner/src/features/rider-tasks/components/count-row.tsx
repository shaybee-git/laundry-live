import { Icon, PressableScale, Text, useTheme } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { RIDER_COLORS } from '@/constants/colors';

export interface CountRowProps {
  name: string;
  expected: number;
  count: number;
  onChange: (count: number) => void;
  testID?: string;
}

/** One line of the pickup count: name, "of n", and a − n + stepper that lights up when it matches. */
export function CountRow({ name, expected, count, onChange, testID }: CountRowProps) {
  const t = useTranslations();
  const { colors } = useTheme();
  const match = count === expected;
  const ink = match ? RIDER_COLORS.navy : colors.ink;
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text weight={600}>{name}</Text>
        <Text variant="caption" tone="muted">
          {t('partner.pickup.of', { count: expected })}
        </Text>
      </View>
      <View
        style={[styles.stepper, { backgroundColor: match ? RIDER_COLORS.periwinkle : colors.soft }]}
        accessibilityLabel={t('partner.pickup.counted', { count, expected })}
      >
        <PressableScale
          onPress={() => onChange(Math.max(0, count - 1))}
          accessibilityRole="button"
          accessibilityLabel={t('partner.pickup.less', { name })}
          style={styles.button}
          testID={testID ? `${testID}-less` : undefined}
        >
          <Icon name="minus" size="s" color={ink} />
        </PressableScale>
        <Text
          weight={700}
          tone={ink}
          style={styles.count}
          testID={testID ? `${testID}-count` : undefined}
        >
          {count}
        </Text>
        <PressableScale
          onPress={() => onChange(Math.min(99, count + 1))}
          accessibilityRole="button"
          accessibilityLabel={t('partner.pickup.more', { name })}
          style={styles.button}
          testID={testID ? `${testID}-more` : undefined}
        >
          <Icon name="plus" size="s" color={ink} />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52 },
  flex: { flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 99, height: 44 },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  count: { minWidth: 22, textAlign: 'center' },
});
