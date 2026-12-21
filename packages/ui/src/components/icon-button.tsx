import { type IconName, MIN_TOUCH_TARGET } from '@dhulai/tokens';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { PressableScale } from '../motion/pressable-scale';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export interface IconButtonProps {
  icon: IconName;
  /** Required: icon-only buttons need a spoken label. */
  accessibilityLabel: string;
  onPress?: () => void;
  /** For a second action, like the basket's long-press to clear. */
  onLongPress?: () => void;
  /** No glass, just the icon (e.g. inside a coloured card). */
  flat?: boolean;
  /** Small red count in the corner. */
  badge?: number;
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** 44 pt round glass button with one icon (prototype `.ib`). */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  onLongPress,
  flat = false,
  badge,
  color,
  disabled = false,
  style,
  testID,
}: IconButtonProps) {
  const { c } = useTheme();
  return (
    <PressableScale
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      pressedScale={0.92}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={style}
    >
      {flat ? (
        <View style={styles.button}>
          <Icon name={icon} color={color} />
        </View>
      ) : (
        <GlassView
          level="control"
          fill={c['icon-button-fill']}
          style={[styles.button, { boxShadow: c['icon-button-shadow'] }]}
        >
          <Icon name={icon} color={color} />
        </GlassView>
      )}
      {badge ? (
        <View style={[styles.badge, { backgroundColor: c.badge }]} pointerEvents="none">
          <Text variant="caption" tone="#FFFFFF" weight={700} style={styles.badgeText}>
            {badge > 99 ? '99+' : String(badge)}
          </Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: MIN_TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    end: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 10, lineHeight: 12 },
});
