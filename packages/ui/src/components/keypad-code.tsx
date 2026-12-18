import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { selectionHaptic } from '../motion/haptics';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export type KeypadCodeStatus = 'entering' | 'accepted' | 'rejected';

export interface KeypadCodeProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  /** Set by the caller after the server answers: green boxes, or a shake. */
  status?: KeypadCodeStatus;
  testID?: string;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

/**
 * Delivery code entry for riders (prototype `r-deliver`): four big boxes and
 * a 3 × 4 keypad. A rejected code shakes the boxes.
 */
export function KeypadCode({
  value,
  onChange,
  length = 4,
  status = 'entering',
  testID,
}: KeypadCodeProps) {
  const t = useTranslations();
  const { colors, c } = useTheme();
  const shake = useSharedValue(0);

  useEffect(() => {
    if (status !== 'rejected') return;
    const step = (x: number) => withTiming(x, { duration: 60, reduceMotion: ReduceMotion.System });
    shake.value = withSequence(step(-10), step(10), step(-8), step(8), step(-4), step(0));
  }, [status, shake]);
  const boxesStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const press = (key: (typeof KEYS)[number]) => {
    selectionHaptic();
    if (key === 'del') onChange(value.slice(0, -1));
    else if (value.length < length) onChange(value + key);
  };
  const accepted = status === 'accepted';

  return (
    <View style={styles.wrap} testID={testID}>
      <Animated.View
        style={[styles.boxes, boxesStyle]}
        accessible
        accessibilityLabel={`${t('keypad.title')}: ${value.split('').join(' ')}`}
        accessibilityLiveRegion="polite"
      >
        {Array.from({ length }, (_, i) => (
          <View
            key={i}
            style={[
              styles.box,
              {
                backgroundColor: accepted ? '#9DB8FF' : c['control-fill'],
                boxShadow: !accepted && i === value.length ? 'inset 0 0 0 2px #9DB8FF' : undefined,
              },
            ]}
          >
            <Text
              variant="title"
              tabular
              align="center"
              tone={accepted ? '#13204A' : colors.ink}
              style={styles.digit}
            >
              {value[i] ?? ''}
            </Text>
          </View>
        ))}
      </Animated.View>
      {/* Keypads read left to right in every language. */}
      <View style={styles.keys}>
        {KEYS.map((key, i) =>
          key === '' ? (
            <View key={`blank-${i}`} style={styles.key} />
          ) : (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={
                key === 'del' ? t('keypad.delete') : t('keypad.digit', { digit: key })
              }
              onPress={() => press(key)}
              disabled={accepted}
              style={({ pressed }) => [
                styles.key,
                { backgroundColor: c['control-fill'] },
                pressed && styles.pressed,
              ]}
            >
              {key === 'del' ? (
                <Icon name="del" color={colors.ink} />
              ) : (
                <Text variant="heading" align="center" style={styles.keyText}>
                  {key}
                </Text>
              )}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  boxes: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, direction: 'ltr' },
  box: {
    flex: 1,
    maxWidth: 72,
    height: 78,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontSize: 30, lineHeight: 36 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, direction: 'ltr' },
  key: {
    width: '31.5%',
    flexGrow: 1,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: { fontSize: 22, lineHeight: 28 },
  pressed: { opacity: 0.6 },
});
