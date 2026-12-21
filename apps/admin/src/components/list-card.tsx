import { Card, useTheme } from '@dhulai/ui';
import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/** A card of rows split by hairlines (prototype `.card` with `.hr`). */
export function ListCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {Children.toArray(children).map((child, i) => (
        <View
          key={i}
          style={
            i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rim } : null
          }
        >
          {child}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { paddingVertical: 4, paddingHorizontal: 16, gap: 0 } });
