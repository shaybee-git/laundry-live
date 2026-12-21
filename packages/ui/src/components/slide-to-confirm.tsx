import { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTranslations } from 'use-intl';
import { GlassView } from '../glass/glass-view';
import { useLocale } from '../i18n/locale-context';
import { Icon } from '../icons/icon';
import { successHaptic } from '../motion/haptics';
import { TIMING } from '../motion/timing';
import { Text } from './text';

export interface SlideToConfirmProps {
  label: string;
  onConfirm: () => void;
  disabled?: boolean;
  testID?: string;
}

const KNOB = 52;
const INSET = 6;
/** Fraction of the track the knob must travel to confirm. */
const THRESHOLD = 0.85;

/**
 * Drag the knob to the end to confirm (rider "slide to arrive", prototype
 * `.slider`). Screen readers get a button that confirms on activate.
 */
export function SlideToConfirm({
  label,
  onConfirm,
  disabled = false,
  testID,
}: SlideToConfirmProps) {
  const t = useTranslations();
  const { direction } = useLocale();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const travel = Math.max(0, width - KNOB - INSET * 2);
  const sign = direction === 'rtl' ? -1 : 1;

  const confirm = () => {
    successHaptic();
    onConfirm();
  };

  const pan = usePanGesture({
    enabled: !disabled && travel > 0,
    onUpdate: (event) => {
      'worklet';
      x.value = Math.max(0, Math.min(travel, event.translationX * sign));
    },
    onDeactivate: () => {
      'worklet';
      if (x.value >= travel * THRESHOLD) {
        x.value = withTiming(travel, TIMING.press);
        scheduleOnRN(confirm);
      } else {
        x.value = withTiming(0, TIMING.spring);
      }
    },
  });

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * sign }] }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: travel ? 1 - (x.value / travel) * 0.9 : 1,
  }));

  return (
    <GlassView
      testID={testID}
      level="control"
      fill="rgba(49,92,245,0.82)"
      fallbackFill="#315CF5"
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={t('confirm.slideHint')}
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'activate' && !disabled) confirm();
      }}
      style={[styles.track, disabled && styles.disabled]}
    >
      <Animated.View style={labelStyle} pointerEvents="none">
        <Text variant="label" tone="#FFFFFF" align="center" style={styles.label}>
          {label}
        </Text>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.knob, knob]}>
          <Icon name="chev" color="#315CF5" />
        </Animated.View>
      </GestureDetector>
    </GlassView>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 64,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)',
  },
  label: { fontSize: 16, lineHeight: 20 },
  knob: {
    position: 'absolute',
    start: INSET,
    top: INSET,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },
  disabled: { opacity: 0.5 },
});
