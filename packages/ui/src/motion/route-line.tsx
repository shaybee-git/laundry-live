import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDrawIn } from '../charts/use-draw-in';

export interface RouteLineProps {
  /** Route points in the canvas's own coordinates. */
  points: readonly (readonly [number, number])[];
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
  playKey?: unknown;
}

/** A route that draws itself along its length (Skia path trim, 1.6 s; prototype `.dl`). */
export function RouteLine({
  points,
  width,
  height,
  color = '#315CF5',
  strokeWidth = 7,
  playKey,
}: RouteLineProps) {
  const progress = useDrawIn(1600, 0, playKey);
  const path = useMemo(() => {
    const builder = Skia.PathBuilder.Make();
    points.forEach(([x, y], i) => (i === 0 ? builder.moveTo(x, y) : builder.lineTo(x, y)));
    return builder.detach();
  }, [points]);
  return (
    <Canvas style={{ width, height }} pointerEvents="none">
      <Path
        path={path}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        strokeJoin="round"
        color={color}
        end={progress}
      />
    </Canvas>
  );
}
