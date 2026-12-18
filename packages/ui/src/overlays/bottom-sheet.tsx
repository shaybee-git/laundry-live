import { type ReactNode, useEffect, useState } from 'react';
import { BackHandler, type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { FILL } from '../lib/styles';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
  testID?: string;
}

/** Distance or flick speed that dismisses the sheet when dragged down. */
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 900;

/**
 * Glass sheet that rises from the bottom over a scrim (prototype `.sheet`).
 * Render it at the root of a screen so it covers the whole screen and the
 * Android blur target stays in the same window. Drag down, tap the scrim or
 * press Back to close.
 */
export function BottomSheet({ visible, onClose, title, children, testID }: BottomSheetProps) {
  const t = useTranslations();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const [height, setHeight] = useState(0);
  const offset = useSharedValue(1000);
  const scrim = useSharedValue(0);

  // Mount as soon as the sheet is asked for; unmount after the closing animation.
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted || height === 0) return;
    if (visible) {
      offset.value = withTiming(0, TIMING.rise);
      scrim.value = withTiming(1, TIMING.rise);
    } else {
      scrim.value = withTiming(0, TIMING.fade);
      offset.value = withTiming(height + 40, TIMING.fade, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      });
    }
  }, [visible, mounted, height, offset, scrim]);

  useEffect(() => {
    if (!visible) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const pan = usePanGesture({
    enabled: visible,
    onUpdate: (event) => {
      'worklet';
      offset.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      'worklet';
      if (event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_VELOCITY) {
        scheduleOnRN(onClose);
      } else {
        offset.set(withTiming(0, TIMING.spring));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));

  if (!mounted) return null;

  return (
    <View style={FILL} testID={testID}>
      <Animated.View style={[FILL, { backgroundColor: c.scrim }, scrimStyle]}>
        <Pressable
          style={FILL}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
      </Animated.View>
      <Animated.View
        style={[styles.anchor, { bottom: 8 + insets.bottom * 0.4 }, sheetStyle]}
        onLayout={(e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height)}
        accessibilityViewIsModal
      >
        <GestureDetector gesture={pan}>
          <GlassView
            level="sheet"
            fill={c['sheet-fill']}
            style={[styles.sheet, { boxShadow: c['sheet-shadow'] }]}
          >
            <View style={[styles.grab, { backgroundColor: c.grab }]} />
            {title ? (
              <Text variant="heading" accessibilityRole="header">
                {title}
              </Text>
            ) : null}
            {children}
          </GlassView>
        </GestureDetector>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 8, right: 8 },
  sheet: { borderRadius: 40, paddingTop: 12, paddingHorizontal: 20, paddingBottom: 30, gap: 14 },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
});
