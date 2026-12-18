import { useTheme } from '@dhulai/ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

function Dot({ on }: { on: boolean }) {
  const { colors, scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const width = useSharedValue(on ? 26 : 8);
  useEffect(() => {
    width.value = reduceMotion
      ? on
        ? 26
        : 8
      : withSpring(on ? 26 : 8, { damping: 14, stiffness: 180 });
  }, [on, reduceMotion, width]);
  const style = useAnimatedStyle(() => ({ width: width.value }));
  const off = scheme === 'dark' ? 'rgba(238,243,255,0.25)' : 'rgba(17,28,68,0.2)';
  return (
    <Animated.View style={[styles.dot, style, { backgroundColor: on ? colors.primary : off }]} />
  );
}

/** Carousel position (prototype `.dots`): the current dot stretches on a spring. */
export function Dots({ count, active }: { count: number; active: number }) {
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => (
        <Dot key={i} on={i === active} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  dot: { height: 8, borderRadius: 9 },
});
