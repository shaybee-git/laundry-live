import { useEffect, useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useLocale } from '../i18n/locale-context';
import { selectionHaptic } from '../motion/haptics';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Spoken name of the whole control, e.g. "Appearance". */
  accessibilityLabel: string;
  testID?: string;
}

const PAD = 4;

/** Segmented control with a glass indicator that slides with the overshoot curve (prototype `.seg`). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  testID,
}: SegmentedControlProps<T>) {
  const { c } = useTheme();
  const { direction } = useLocale();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const segment = options.length ? (width - PAD * 2) / options.length : 0;
  // Yoga mirrors the buttons in right-to-left layouts; the indicator follows.
  const visual = direction === 'rtl' ? options.length - 1 - index : index;
  const left = useSharedValue(PAD + visual * segment);

  useEffect(() => {
    left.value = withTiming(PAD + visual * segment, TIMING.spring);
  }, [visual, segment, left]);

  const indicator = useAnimatedStyle(() => ({ left: left.value }));

  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[
        styles.track,
        { backgroundColor: c['segment-track'], boxShadow: c['segment-track-shadow'] },
      ]}
    >
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              width: segment,
              backgroundColor: c['segment-indicator'],
              boxShadow: c['segment-indicator-shadow'],
            },
            indicator,
          ]}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              selectionHaptic();
              onChange(option.value);
            }}
            hitSlop={{ top: 4, bottom: 4 }}
            style={styles.segment}
          >
            <Text
              variant="label"
              align="center"
              tone={selected ? c['segment-label-active'] : c['segment-label']}
              style={styles.label}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: 16, padding: PAD },
  indicator: { position: 'absolute', top: PAD, bottom: PAD, borderRadius: 12 },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 14, lineHeight: 18 },
});
