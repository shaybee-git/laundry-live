import { type IconName } from '@dhulai/tokens';
import { useEffect, useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { useLocale } from '../i18n/locale-context';
import { Icon } from '../icons/icon';
import { selectionHaptic } from '../motion/haptics';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface TabItem<K extends string> {
  key: K;
  label: string;
  icon: IconName;
  badge?: number;
}

export interface TabBarProps<K extends string> {
  tabs: readonly TabItem<K>[];
  active: K;
  onChange: (key: K) => void;
  /** Lay out in the page flow instead of floating above the screen (kit, docs). */
  inline?: boolean;
  testID?: string;
}

const PAD = 6;

/**
 * Floating glass tab bar with a sliding lens behind the active tab (prototype
 * `.tabbar`). Usable as the `tabBar` of an Expo Router `<Tabs>`.
 */
export function TabBar<K extends string>({
  tabs,
  active,
  onChange,
  inline = false,
  testID,
}: TabBarProps<K>) {
  const t = useTranslations();
  const { c } = useTheme();
  const { direction } = useLocale();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === active),
  );
  const tabWidth = tabs.length ? (width - PAD * 2) / tabs.length : 0;
  const sign = direction === 'rtl' ? -1 : 1;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withTiming(index * tabWidth, TIMING.lens);
  }, [index, tabWidth, x]);

  const lens = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * sign }] }));

  return (
    <GlassView
      testID={testID}
      level="bar"
      scrolls={inline}
      fill={c['tab-bar-fill']}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
      style={[
        styles.bar,
        inline ? null : [styles.floating, { bottom: Math.max(26, insets.bottom + 8) }],
        { boxShadow: c['tab-bar-shadow'] },
      ]}
    >
      {tabWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.lens,
            {
              width: tabWidth,
              backgroundColor: c['tab-indicator'],
              boxShadow: c['tab-indicator-shadow'],
            },
            lens,
          ]}
        />
      ) : null}
      {tabs.map((tab) => {
        const selected = tab.key === active;
        const tone = selected ? c['tab-label-active'] : c['tab-label'];
        const badge = tab.badge ? `, ${t('tabs.badge', { count: tab.badge })}` : '';
        return (
          <Pressable
            key={tab.key}
            onPress={() => {
              if (!selected) selectionHaptic();
              onChange(tab.key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`${tab.label}${badge}`}
            style={styles.tab}
          >
            <Icon name={tab.icon} size="m" color={tone} filled={selected} />
            <Text variant="caption" weight={600} tone={tone} style={styles.label} numberOfLines={1}>
              {tab.label}
            </Text>
            {tab.badge ? (
              <View style={[styles.badge, { backgroundColor: c.badge }]} pointerEvents="none">
                <Text variant="caption" weight={700} tone="#FFFFFF" style={styles.badgeText}>
                  {tab.badge > 9 ? '9+' : String(tab.badge)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  floating: { position: 'absolute', left: 18, right: 18 },
  bar: {
    height: 70,
    borderRadius: 999,
    paddingHorizontal: PAD,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lens: { position: 'absolute', start: PAD, top: 6, height: 58, borderRadius: 22 },
  tab: {
    flex: 1,
    height: 58,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: { fontSize: 11 },
  badge: {
    position: 'absolute',
    top: 8,
    end: '28%',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 10, lineHeight: 14 },
});
