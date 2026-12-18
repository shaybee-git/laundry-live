import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { BrandMark } from '../illustrations/brand-mark';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface PushBannerProps {
  title: string;
  body: string;
  visible: boolean;
  onPress?: () => void;
  /** Lay out in the page flow instead of dropping in over the screen (kit, docs). */
  inline?: boolean;
}

/**
 * In-app preview of a push notification (prototype `.push`), shown while the
 * app is open. Real push delivery arrives with the notifications phase.
 */
export function PushBanner({ title, body, visible, onPress, inline = false }: PushBannerProps) {
  const t = useTranslations();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(-140);

  useEffect(() => {
    y.value = withTiming(visible ? 0 : -140, visible ? TIMING.lens : TIMING.fade);
  }, [visible, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return (
    <Animated.View
      style={[inline ? null : [styles.anchor, { top: Math.max(54, insets.top + 4) }], style]}
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
    >
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${body}`}
        accessibilityLiveRegion="polite"
      >
        <GlassView
          level="bar"
          scrolls={inline}
          fill={c['push-fill']}
          style={[styles.banner, { boxShadow: c['push-shadow'] }]}
        >
          <View style={styles.appIcon}>
            <BrandMark width={26} color="#FFFFFF" background="#2448D8" />
          </View>
          <View style={styles.copy}>
            <View style={styles.titleRow}>
              <Text
                variant="body"
                weight={600}
                tone={c['push-ink']}
                style={styles.title}
                numberOfLines={1}
              >
                {title}
              </Text>
              <Text variant="caption" tone={c['push-ink']} style={styles.now}>
                {t('common.now')}
              </Text>
            </View>
            <Text variant="caption" tone={c['push-ink']} style={styles.body} numberOfLines={2}>
              {body}
            </Text>
          </View>
        </GlassView>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 10, right: 10 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  appIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'linear-gradient(180deg, #4A72FF, #2448D8)',
  },
  copy: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  title: { flex: 1, fontSize: 14 },
  now: { opacity: 0.6 },
  body: { opacity: 0.8 },
});
