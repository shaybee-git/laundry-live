import { MapDrawing, MapPin } from '@dhulai/ui';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/** How far the map can be dragged from where it opened (prototype: ±180 px). */
const LIMIT = 180;

export interface MapOffset {
  x: number;
  y: number;
}

/**
 * The stylised map (Google Maps arrives in Phase 8). Drag it under the fixed
 * pin; the pin lifts while moving and `onSettle` reports the final offset.
 */
export function DraggableMap({
  resetKey,
  onSettle,
  label,
}: {
  /** Change it to recentre the map (a search result, my location). */
  resetKey: unknown;
  onSettle: (offset: MapOffset) => void;
  label: string;
}) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    x.set(withSpring(0));
    y.set(withSpring(0));
  }, [resetKey, x, y]);

  const pan = Gesture.Pan()
    .onBegin(() => {
      startX.set(x.get());
      startY.set(y.get());
      scheduleOnRN(setLifted, true);
    })
    .onUpdate((e) => {
      x.set(Math.max(-LIMIT, Math.min(LIMIT, startX.get() + e.translationX)));
      y.set(Math.max(-LIMIT, Math.min(LIMIT, startY.get() + e.translationY)));
    })
    .onFinalize(() => {
      scheduleOnRN(setLifted, false);
      scheduleOnRN(onSettle, { x: x.get(), y: y.get() });
    });

  const moved = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.map} accessible accessibilityLabel={label} accessibilityRole="adjustable">
        <Animated.View style={[StyleSheet.absoluteFill, moved]}>
          <MapDrawing />
        </Animated.View>
        <View style={styles.pinSpot} pointerEvents="none">
          <View style={styles.shadow} />
          <View style={styles.pin}>
            <MapPin icon="home" fill="#315CF5" ink="#9DB8FF" lifted={lifted} />
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    backgroundColor: '#E8EEF8',
  },
  pinSpot: { position: 'absolute', left: '50%', top: '42%', width: 0, height: 0 },
  pin: { position: 'absolute', left: -23, top: -46 },
  shadow: {
    position: 'absolute',
    left: -6,
    top: -2,
    width: 12,
    height: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
});
