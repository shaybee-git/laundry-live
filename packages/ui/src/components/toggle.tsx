import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useLocale } from '../i18n/locale-context';
import { selectionHaptic } from '../motion/haptics';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  /** What the switch controls, e.g. "Order updates". */
  accessibilityLabel: string;
  disabled?: boolean;
  testID?: string;
}

const TRAVEL = 20;

/** 52 × 32 switch with a springy knob (prototype `.tog`). */
export function Toggle({
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  testID,
}: ToggleProps) {
  const { c } = useTheme();
  const { direction } = useLocale();
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.value = withTiming(value ? 1 : 0, TIMING.knob);
  }, [value, on]);

  const sign = direction === 'rtl' ? -1 : 1;
  const off = c['toggle-off'];
  const onColour = c['toggle-on'];
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(Math.min(1, Math.max(0, on.value)), [0, 1], [off, onColour]),
  }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: on.value * TRAVEL * sign }] }));

  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        selectionHaptic();
        onChange(!value);
      }}
      style={disabled ? styles.disabled : undefined}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 52, height: 32, borderRadius: 99, padding: 3, flexDirection: 'row' },
  knob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
  },
  disabled: { opacity: 0.5 },
});
