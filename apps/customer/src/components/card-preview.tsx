import { BrandMark, Text } from '@dhulai/ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export interface CardPreviewProps {
  number: string;
  holder: string;
  expiry: string;
  brand?: string;
  /** Shows the back (CVV side), as when the CVV field is focused. */
  flipped?: boolean;
  cvv?: string;
  width?: number;
}

const FACE = 'linear-gradient(135deg, #3D6BFF, #13204A)';

/** The card the prototype shows on onboarding and Add card (`.vcard`), flipping to its back. */
export function CardPreview({
  number,
  holder,
  expiry,
  brand = 'VISA',
  flipped = false,
  cvv = '',
  width = 290,
}: CardPreviewProps) {
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(flipped ? 1 : 0);
  useEffect(() => {
    turn.value = reduceMotion ? (flipped ? 1 : 0) : withTiming(flipped ? 1 : 0, { duration: 700 });
  }, [flipped, reduceMotion, turn]);

  const front = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateY: `${interpolate(turn.value, [0, 1], [0, 180])}deg` },
    ],
  }));
  const back = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateY: `${interpolate(turn.value, [0, 1], [180, 360])}deg` },
    ],
  }));

  return (
    <View
      style={[styles.card, { width }]}
      accessible
      accessibilityLabel={`${brand} ${number}, ${holder}, ${expiry}`}
    >
      <Animated.View style={[styles.face, front]}>
        <View style={styles.row}>
          <BrandMark width={40} color="#FFFFFF" background="#315CF5" />
          <Text weight={700} tone="#FFFFFF" style={styles.brand}>
            {brand}
          </Text>
        </View>
        <Text weight={600} tone="#FFFFFF" style={styles.number} tabular>
          {number}
        </Text>
        <View style={styles.row}>
          <Text variant="caption" tone="#FFFFFF">
            {holder}
          </Text>
          <Text variant="caption" tone="#FFFFFF" tabular>
            {expiry}
          </Text>
        </View>
      </Animated.View>
      <Animated.View style={[styles.face, styles.backFace, back]}>
        <View style={styles.stripe} />
        <View style={styles.cvvBox}>
          <Text weight={700} tone="#0F1A3D" tabular>
            {cvv.padEnd(3, '•')}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { height: 196 },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 26,
    padding: 22,
    overflow: 'hidden',
    justifyContent: 'space-between',
    backfaceVisibility: 'hidden',
    backgroundImage: FACE,
    boxShadow: '0 20px 40px rgba(23,37,84,0.35)',
  },
  backFace: { justifyContent: 'flex-start', paddingHorizontal: 0, gap: 18 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { letterSpacing: 1.9 },
  number: { fontSize: 20, lineHeight: 26, letterSpacing: 2.8 },
  stripe: { height: 44, backgroundColor: 'rgba(0,0,0,0.55)', marginTop: 8 },
  cvvBox: {
    alignSelf: 'flex-end',
    marginRight: 22,
    width: 80,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
