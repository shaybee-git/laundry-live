import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { useTheme } from '../theme/theme-context';

/**
 * The rider on the live map (prototype `.rider`): navy disc with a bike,
 * white ring and a pulse. Phase 3 places it on the map and glides it between
 * GPS fixes; here it is the marker itself.
 */
export function RiderMarker() {
  const t = useTranslations();
  const { c } = useTheme();
  const reduceMotion = useReducedMotion();
  const ping = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    ping.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
    return () => cancelAnimation(ping);
  }, [reduceMotion, ping]);
  const pulse = useAnimatedStyle(() => ({
    opacity: 1 - ping.value,
    transform: [{ scale: 0.5 + 0.9 * ping.value }],
  }));
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('rider.label')}
    >
      {reduceMotion ? null : (
        <Animated.View style={[styles.pulse, { backgroundColor: c['rider-pulse'] }, pulse]} />
      )}
      <View
        style={[
          styles.disc,
          {
            backgroundColor: c['rider-fill'],
            boxShadow: `0 0 0 5px ${c['rider-ring']}, 0 10px 24px rgba(0,0,0,0.25)`,
          },
        ]}
      >
        <Icon name="bike" color={c['rider-ink']} />
      </View>
    </View>
  );
}

const SIZE = 48;
const styles = StyleSheet.create({
  wrap: { width: SIZE + 36, height: SIZE + 36, alignItems: 'center', justifyContent: 'center' },
  pulse: {
    position: 'absolute',
    width: SIZE + 36,
    height: SIZE + 36,
    borderRadius: (SIZE + 36) / 2,
  },
  disc: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
