import type { TaskKind } from '@dhulai/contracts';
import { MapDrawing, MapPin, RiderMarker, RouteLine } from '@dhulai/ui';
import { memo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { RIDER_COLORS } from '@/constants/colors';
import { TASK_ICON } from '../utils/task-copy';

type Pt = readonly [number, number];

/**
 * The prototype's route on the stylised map (`r-nav`), in screen points.
 * Real routing and turn-by-turn arrive with Google Maps in Phase 8.
 */
const ROUTE: readonly Pt[] = [
  [195, 470],
  [195, 404],
  [134, 404],
  [134, 304],
  [244, 304],
  [244, 210],
];

export const NavMap = memo(function NavMap({ kind, label }: { kind: TaskKind; label: string }) {
  const { width, height } = useWindowDimensions();
  // Centre the 390-pt prototype drawing on wider phones.
  const dx = (width - 390) / 2;
  const points = ROUTE.map(([x, y]) => [x + dx, y] as const);
  const start = points[0] ?? [0, 0];
  const end = points[points.length - 1] ?? [0, 0];
  return (
    <View style={StyleSheet.absoluteFill} accessible accessibilityLabel={label}>
      <MapDrawing offset={{ x: -200 + dx, y: -200 }} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <RouteLine points={points} width={width} height={height} strokeWidth={9} />
        <View style={[styles.at, { left: end[0], top: end[1] }]}>
          <MapPin icon={TASK_ICON[kind]} fill={RIDER_COLORS.gold} ink={RIDER_COLORS.navy} />
        </View>
        <View style={[styles.at, styles.centred, { left: start[0], top: start[1] }]}>
          <RiderMarker />
        </View>
      </View>
    </View>
  );
});

// The marker is 84 pt square; its centre sits on the route's first point.
const styles = StyleSheet.create({
  at: { position: 'absolute' },
  centred: { marginLeft: -42, marginTop: -42 },
});
