import { type ComponentRef, type Ref, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { PressableScale } from '../motion/pressable-scale';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface BasketDockProps {
  /** Pieces in the basket. */
  count: number;
  /** Formatted total, for example "Rs 1,040" (the price comes from the API). */
  total: string;
  onPress: () => void;
  /** `light` (white button, kit) or `accent` (soft blue, customer screens). */
  buttonTone?: 'light' | 'accent';
  /** Ref on the button, so a "fly to basket" dot can be aimed at it. */
  targetRef?: Ref<ComponentRef<typeof View>>;
  /** Lay out in the page flow instead of floating above the screen (kit, docs). */
  inline?: boolean;
  testID?: string;
}

const BUTTON_FILL = { light: '#FFFFFF', accent: '#9DB8FF' } as const;

/** Dark glass dock with the basket summary and a "View basket" button (prototype `.dock`). */
export function BasketDock({
  count,
  total,
  onPress,
  buttonTone = 'light',
  targetRef,
  inline = false,
  testID,
}: BasketDockProps) {
  const t = useTranslations();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const rise = useSharedValue(120);
  const bump = useSharedValue(1);

  useEffect(() => {
    rise.value = withTiming(0, TIMING.rise);
  }, [rise]);

  useEffect(() => {
    if (count > 0)
      bump.value = withSequence(withTiming(1.18, { duration: 180 }), withTiming(1, TIMING.bump));
  }, [count, bump]);

  const dockStyle = useAnimatedStyle(() => ({ transform: [{ translateY: rise.value }] }));
  const countStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  const pieces = t('basket.pieces', { count });

  return (
    <Animated.View
      testID={testID}
      style={[
        inline ? null : [styles.anchor, { bottom: Math.max(30, insets.bottom + 10) }],
        dockStyle,
      ]}
    >
      <GlassView
        level="bar"
        scrolls={inline}
        fill={c['dock-fill']}
        style={[styles.dock, { boxShadow: c['dock-shadow'] }]}
      >
        <View style={styles.summary} accessible accessibilityLabel={`${pieces}, ${total}`}>
          <Animated.View style={countStyle}>
            <Text variant="caption" weight={600} tone="#C7D6FF" numberOfLines={1}>
              {pieces}
            </Text>
          </Animated.View>
          <Text variant="label" weight={700} tone="#FFFFFF" tabular numberOfLines={1}>
            {total}
          </Text>
        </View>
        <View ref={targetRef} collapsable={false}>
          <PressableScale
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={t('basket.view')}
            style={[styles.button, { backgroundColor: BUTTON_FILL[buttonTone] }]}
          >
            <Icon name="bag" size="s" color="#0F1A3D" />
            <Text variant="body" weight={700} tone="#0F1A3D">
              {t('basket.view')}
            </Text>
          </PressableScale>
        </View>
      </GlassView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 16, right: 16 },
  dock: {
    height: 70,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingEnd: 8,
    paddingStart: 18,
    gap: 12,
  },
  summary: { flex: 1 },
  button: {
    height: 50,
    borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
