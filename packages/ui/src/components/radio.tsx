import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { selectionHaptic } from '../motion/haptics';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface RadioProps {
  selected: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  testID?: string;
}

/** 22 pt radio; the ring thickens into a filled dot when selected (prototype `.rad`). */
export function Radio({ selected, onPress, accessibilityLabel, testID }: RadioProps) {
  const { colors, c } = useTheme();
  const on = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    on.value = withTiming(selected ? 1 : 0, { ...TIMING.knob, duration: 300 });
  }, [selected, on]);
  const rim = c['radio-rim'];
  const primary = colors.primary;
  const ring = useAnimatedStyle(() => ({
    borderWidth: 2 + 5 * Math.max(0, on.value),
    borderColor: interpolateColor(Math.min(1, Math.max(0, on.value)), [0, 1], [rim, primary]),
  }));
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      hitSlop={11}
      onPress={() => {
        selectionHaptic();
        onPress?.();
      }}
    >
      <Animated.View style={[styles.radio, ring]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  radio: { width: 22, height: 22, borderRadius: 11 },
});
