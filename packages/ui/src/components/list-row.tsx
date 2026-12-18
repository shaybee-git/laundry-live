import { type IconName } from '@dhulai/tokens';
import { Children, Fragment, type ReactNode, isValidElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '../icons/icon';
import { tapHaptic } from '../motion/haptics';
import { useTheme } from '../theme/theme-context';
import { Card } from './card';
import { Text } from './text';

export interface ListRowProps {
  title: string;
  icon?: IconName;
  /** Short value at the end, e.g. "Rs 1,250" or "3". */
  value?: string;
  /** Custom trailing content (a Toggle, a SegmentedControl…). Replaces the chevron. */
  trailing?: ReactNode;
  onPress?: () => void;
  testID?: string;
}

/** 58 pt settings row (prototype account screen): icon, title, value, chevron. */
export function ListRow({ title, icon, value, trailing, onPress, testID }: ListRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {icon ? <Icon name={icon} color={colors.primary} /> : null}
      <Text variant="body" weight={600} style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {value ? (
        <Text variant="caption" weight={400} tone="muted" numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {trailing ?? (onPress ? <Icon name="chev" size="s" color={colors.muted} /> : null)}
    </>
  );
  if (!onPress) {
    return (
      <View
        testID={testID}
        style={styles.row}
        accessible={!trailing}
        accessibilityLabel={value ? `${title}, ${value}` : title}
      >
        {body}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}, ${value}` : title}
      onPress={() => {
        tapHaptic();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

/** A card of rows separated by hairlines (prototype account groups). */
export function ListGroup({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <Card style={styles.group}>
      {rows.map((row, index) => (
        <Fragment key={row.key ?? index}>
          {index > 0 ? <View style={[styles.divider, { backgroundColor: c.divider }]} /> : null}
          {row}
        </Fragment>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  group: { paddingVertical: 4, paddingHorizontal: 16 },
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
  pressed: { opacity: 0.6 },
  divider: { height: 1 },
});
