import { Text } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';

/** "Services · Priced per piece" style row (prototype `.row.sp > .h2`). */
export function SectionHeader({ title, aside }: { title: string; aside?: string }) {
  return (
    <View style={styles.row}>
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      {aside ? (
        <Text variant="caption" tone="muted">
          {aside}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
