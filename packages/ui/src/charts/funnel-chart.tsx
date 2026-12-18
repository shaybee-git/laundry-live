import { StyleSheet, View } from 'react-native';
import { Text } from '../components/text';
import { GradientBar } from './gradient-bar';

export interface FunnelStep {
  label: string;
  /** 0–100, share of the first step. */
  percent: number;
  /** Count shown after the bar, e.g. "1,284". */
  value: string;
}

/** Conversion funnel (prototype admin insights): label, 26 pt bar, count. */
export function FunnelChart({
  steps,
  playKey,
}: {
  steps: readonly FunnelStep[];
  playKey?: unknown;
}) {
  return (
    <View style={styles.list}>
      {steps.map((step) => (
        <View
          key={step.label}
          style={styles.row}
          accessible
          accessibilityLabel={`${step.label}: ${step.value}`}
        >
          <Text variant="caption" weight={400} style={styles.label} numberOfLines={1}>
            {step.label}
          </Text>
          <View style={styles.bar}>
            <GradientBar percent={step.percent} height={26} radius={9} playKey={playKey} />
          </View>
          <Text variant="caption" weight={700} tabular align="end" style={styles.value}>
            {step.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 110 },
  bar: { flex: 1 },
  value: { width: 52 },
});
