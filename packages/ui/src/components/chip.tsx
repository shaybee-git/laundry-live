import { type IconName, SHADOWS } from '@dhulai/tokens';
import { StyleSheet, View } from 'react-native';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { selectionHaptic } from '../motion/haptics';
import { PressableScale } from '../motion/pressable-scale';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  testID?: string;
}

/** Filter or option chip, 40 pt pill (prototype `.chip`). Selected chips use the blue gradient. */
export function Chip({ label, selected = false, onPress, icon, testID }: ChipProps) {
  const { colors, c, scheme } = useTheme();
  const ink = selected ? '#FFFFFF' : colors.ink;
  const body = (
    <View style={styles.row}>
      {icon ? <Icon name={icon} size="s" color={ink} /> : null}
      <Text variant="label" tone={ink} style={styles.label}>
        {label}
      </Text>
    </View>
  );
  return (
    <PressableScale
      testID={testID}
      haptic={false}
      onPress={() => {
        selectionHaptic();
        onPress?.();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={2}
    >
      {selected ? (
        <View
          style={[
            styles.chip,
            { backgroundImage: c['primary-gradient'], boxShadow: SHADOWS[scheme].chipSelected },
          ]}
        >
          {body}
        </View>
      ) : (
        <GlassView
          level="control"
          fill={c['chip-fill']}
          style={[styles.chip, { boxShadow: c['chip-shadow'] }]}
        >
          {body}
        </GlassView>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: { height: 40, borderRadius: 999, paddingHorizontal: 16, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 14, lineHeight: 18 },
});
