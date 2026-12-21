import { Text } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';

export interface LegendItem {
  color: string;
  label: string;
  value: string;
}

/** Colour key beside a donut (prototype `legend`). */
export function Legend({ items }: { items: readonly LegendItem[] }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.label} style={styles.row}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <Text variant="caption" style={styles.flex} numberOfLines={1}>
            {item.label}
          </Text>
          <Text variant="caption" weight={700}>
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 3 },
  flex: { flex: 1 },
});
