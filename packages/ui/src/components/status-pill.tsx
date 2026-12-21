import { type ComponentTokenKey } from '@dhulai/tokens';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export type StatusTone = 'success' | 'warning' | 'info' | 'danger' | 'live';

export interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

function Dot({ color, blink }: { color: string; blink: boolean }) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (!blink || reduceMotion) return;
    opacity.value = withRepeat(withTiming(0.25, { duration: 600 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [blink, reduceMotion, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

/**
 * Order and account status (prototype `.pill`): always a dot plus a word, so
 * the state never depends on colour alone. The live dot blinks.
 */
export function StatusPill({ label, tone }: StatusPillProps) {
  const { c } = useTheme();
  const bg = c[`pill-${tone}-bg` as ComponentTokenKey];
  const fg = c[`pill-${tone}-fg` as ComponentTokenKey];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]} accessible accessibilityLabel={label}>
      <Dot color={fg} blink={tone === 'live'} />
      <Text variant="caption" weight={600} tone={fg} style={styles.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 26,
    borderRadius: 999,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, lineHeight: 16 },
});
