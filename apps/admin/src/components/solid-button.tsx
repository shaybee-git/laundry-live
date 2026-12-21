import { type IconName } from '@dhulai/tokens';
import { Icon, PressableScale, Text } from '@dhulai/ui';
import { StyleSheet } from 'react-native';

/** A full-width button in fixed colours, for coloured backgrounds (prototype `.btn.sg` and friends). */
export function SolidButton({
  title,
  onPress,
  background,
  color,
  icon,
  testID,
}: {
  title: string;
  onPress: () => void;
  background: string;
  color: string;
  icon?: IconName;
  testID?: string;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      testID={testID}
      style={[styles.button, { backgroundColor: background }]}
    >
      {icon ? <Icon name={icon} size="s" color={color} /> : null}
      <Text variant="label" tone={color} style={styles.label}>
        {title}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 22,
  },
  label: { fontSize: 16, lineHeight: 20 },
});
