import { Canvas, Path, Skia, type SkPath } from '@shopify/react-native-skia';
import { type ReactNode, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';
import { FILL } from '../lib/styles';
import { useTheme } from '../theme/theme-context';
import { useDrawIn } from './use-draw-in';

export interface DonutSegment {
  value: number;
  color: string;
  label: string;
}

export interface DonutChartProps {
  segments: readonly DonutSegment[];
  size?: number;
  thickness?: number;
  /** Shown in the hole, e.g. the total. */
  center?: ReactNode;
  accessibilityLabel: string;
  playKey?: unknown;
}

/** Gap between segments along the ring, in points (prototype: 4). */
const GAP = 4;

function Segment({
  ring,
  from,
  to,
  color,
  thickness,
  progress,
}: {
  ring: SkPath;
  from: number;
  to: number;
  color: string;
  thickness: number;
  progress: SharedValue<number>;
}) {
  // The whole ring sweeps in clockwise; each segment shows its part of the sweep.
  const end = useDerivedValue(() => Math.max(from, Math.min(to, progress.value)));
  return (
    <Path
      path={ring}
      style="stroke"
      strokeWidth={thickness}
      strokeCap="round"
      color={color}
      start={from}
      end={end}
    />
  );
}

/** Donut chart (prototype `donut`): soft track, rounded segments with small gaps, content in the middle. */
export function DonutChart({
  segments,
  size = 136,
  thickness = 18,
  center,
  accessibilityLabel,
  playKey,
}: DonutChartProps) {
  const { colors } = useTheme();
  const progress = useDrawIn(1200, 0, playKey);
  const radius = (size - thickness) / 2;
  const ring = useMemo(() => {
    // Start at 12 o'clock and go clockwise.
    return Skia.PathBuilder.Make()
      .addArc(
        { x: thickness / 2, y: thickness / 2, width: radius * 2, height: radius * 2 },
        -90,
        359.999,
      )
      .detach();
  }, [radius, thickness]);

  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const circumference = 2 * Math.PI * radius;
  const gap = GAP / circumference;
  const arcs = segments.map((segment, i) => {
    const from = segments.slice(0, i).reduce((sum, s) => sum + s.value, 0) / total;
    const end = from + segment.value / total;
    return { ...segment, from, to: Math.max(from, end - gap) };
  });

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <Canvas style={{ width: size, height: size }}>
        <Path path={ring} style="stroke" strokeWidth={thickness} color={colors.soft} />
        {arcs.map((arc) => (
          <Segment
            key={arc.label}
            ring={ring}
            from={arc.from}
            to={arc.to}
            color={arc.color}
            thickness={thickness}
            progress={progress}
          />
        ))}
      </Canvas>
      {center ? <View style={styles.center}>{center}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...FILL, alignItems: 'center', justifyContent: 'center' },
});
