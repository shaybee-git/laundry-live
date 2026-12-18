import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { PressableDim } from '../motion/pressable-dim';
import { selectionHaptic } from '../motion/haptics';
import { PressableScale } from '../motion/pressable-scale';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export interface QuantityStepperProps {
  /** Name of the item, used in spoken labels ("Add one Shirt"). */
  itemName: string;
  count: number;
  onChange: (count: number) => void;
  max?: number;
  /** Called when "Add" is pressed (0 → 1); use it to start the fly-to-basket dot. */
  onAdd?: () => void;
  testID?: string;
}

const morph = LinearTransition.duration(TIMING.spring.duration)
  .easing(TIMING.spring.easing)
  .reduceMotion(ReduceMotion.System);

/**
 * "+ Add" that morphs into a − n + stepper (prototype `.add` → `.stp`).
 * Screen readers get one adjustable control with increment/decrement actions.
 */
export function QuantityStepper({
  itemName,
  count,
  onChange,
  max = 99,
  onAdd,
  testID,
}: QuantityStepperProps) {
  const t = useTranslations();
  const { c } = useTheme();
  const bump = useSharedValue(1);
  const previous = useRef(count);

  useEffect(() => {
    if (count !== previous.current && count > 0) {
      bump.value = withSequence(withTiming(1.18, { duration: 180 }), withTiming(1, TIMING.bump));
    }
    previous.current = count;
  }, [count, bump]);
  const countStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  const change = (next: number) => {
    selectionHaptic();
    onChange(Math.max(0, Math.min(max, next)));
  };

  if (count === 0) {
    return (
      <Animated.View layout={morph} entering={FadeIn.duration(200)} exiting={FadeOut.duration(120)}>
        <PressableScale
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={t('basket.increase', { item: itemName })}
          hitSlop={2}
          onPress={() => {
            onAdd?.();
            change(1);
          }}
          style={[styles.add, { backgroundColor: c['add-fill'] }]}
        >
          <Icon name="plus" size="s" color={c['add-ink']} />
          <Text variant="label" tone={c['add-ink']} style={styles.addLabel}>
            {t('basket.add')}
          </Text>
        </PressableScale>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      testID={testID}
      layout={morph}
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(120)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t('basket.quantity', { count, item: itemName })}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'increment') change(count + 1);
        if (event.nativeEvent.actionName === 'decrement') change(count - 1);
      }}
      style={[styles.stepper, { backgroundImage: c['primary-gradient'] }]}
    >
      <PressableDim
        accessibilityLabel={t('basket.decrease', { item: itemName })}
        accessibilityRole="button"
        hitSlop={5}
        onPress={() => change(count - 1)}
        style={styles.step}
        pressedStyle={styles.pressed}
      >
        <Icon name="minus" size="s" color="#FFFFFF" />
      </PressableDim>
      <Animated.View style={countStyle}>
        <Text
          variant="label"
          weight={700}
          tone="#FFFFFF"
          tabular
          align="center"
          style={styles.count}
        >
          {String(count)}
        </Text>
      </Animated.View>
      <PressableDim
        accessibilityLabel={t('basket.increase', { item: itemName })}
        accessibilityRole="button"
        hitSlop={5}
        disabled={count >= max}
        onPress={() => change(count + 1)}
        style={styles.step}
        pressedStyle={styles.pressed}
      >
        <Icon name="plus" size="s" color="#FFFFFF" />
      </PressableDim>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  add: {
    height: 40,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addLabel: { fontSize: 14, lineHeight: 18 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: 14,
    padding: 3,
    alignSelf: 'flex-start',
  },
  step: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: 'rgba(255,255,255,0.15)' },
  count: { minWidth: 22, fontSize: 15, lineHeight: 20 },
});
