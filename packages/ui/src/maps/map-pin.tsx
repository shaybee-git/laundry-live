import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import type { IconName } from '@dhulai/tokens';
import { Icon } from '../icons/icon';

export interface MapPinProps {
  icon: IconName;
  /** Pin colour and icon colour. */
  fill: string;
  ink: string;
  /** Lifts the pin while the map is dragged (address screen). */
  lifted?: boolean;
  accessibilityLabel?: string;
}

/**
 * Teardrop pin (prototype `.pinm`). Its point sits at the parent's origin, so
 * place it with `left`/`top` at the spot it marks.
 */
export function MapPin({ icon, fill, ink, lifted = false, accessibilityLabel }: MapPinProps) {
  const lift = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(lifted ? -14 : 0, { damping: 14, stiffness: 220 }) }],
  }));
  return (
    <Animated.View
      style={[styles.anchor, lift]}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      pointerEvents="none"
    >
      <View style={[styles.pin, { backgroundColor: fill }]}>
        <View style={styles.upright}>
          <Icon name={icon} size="s" color={ink} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', width: 46, height: 46, marginLeft: -23, marginTop: -46 },
  pin: {
    width: 46,
    height: 46,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    borderBottomRightRadius: 23,
    borderBottomLeftRadius: 6,
    transform: [{ rotate: '-45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 10px 24px rgba(0,0,0,0.2)',
  },
  upright: { transform: [{ rotate: '45deg' }] },
});
