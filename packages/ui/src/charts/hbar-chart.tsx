import { StyleSheet, View } from 'react-native';
import { Text } from '../components/text';
import { GradientBar } from './gradient-bar';

export interface HBarRow {
  label: string;
  /** 0–100, bar length. */
  percent: number;
  /** Value shown at the end of the label row, e.g. "Rs 1.4M". */
  value: string;
}

/** Horizontal bars with a label row above each (prototype `hbars`), e.g. top areas. */
export function HBarChart({ rows, playKey }: { rows: readonly HBarRow[]; playKey?: unknown }) {
  return (
    <View style={styles.list}>
      {rows.map((row) => (
        <View
          key={row.label}
          style={styles.row}
          accessible
          accessibilityLabel={`${row.label}: ${row.value}`}
        >
          <View style={styles.labels}>
            <Text variant="caption" weight={400}>
              {row.label}
            </Text>
            <Text variant="caption" weight={700} tabular>
              {row.value}
            </Text>
          </View>
          <GradientBar percent={row.percent} playKey={playKey} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  row: { gap: 4 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
});
