import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../components/text';

/** One block of the kit page: heading, one-line lead, content. */
export function KitSection({
  title,
  lead,
  children,
}: {
  title?: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      {title ? (
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {lead ? (
        <Text variant="body" tone="muted">
          {lead}
        </Text>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

/** Wrapping row of kit samples. */
export function KitRow({ children, gap = 10 }: { children: ReactNode; gap?: number }) {
  return <View style={[styles.row, { gap }]}>{children}</View>;
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20, paddingVertical: 18, gap: 6 },
  body: { marginTop: 10, gap: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
