import {
  Canvas,
  DashPathEffect,
  Line,
  LinearGradient,
  Path,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';
import { withAlpha } from '../lib/color';
import { useTheme } from '../theme/theme-context';
import { CHART_COLORS } from './chart-colors';
import { useDrawIn } from './use-draw-in';

export interface LineChartProps {
  values: readonly number[];
  /** Optional comparison series, drawn dashed in amber. */
  compare?: readonly number[];
  height?: number;
  color?: string;
  /** Spoken summary, e.g. "Revenue rose from Rs 118k to Rs 186k". */
  accessibilityLabel: string;
  playKey?: unknown;
}

function linePath(
  values: readonly number[],
  width: number,
  height: number,
  min: number,
  max: number,
) {
  const builder = Skia.PathBuilder.Make();
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const y = (v: number) => height - 6 - ((v - min) / (max - min || 1)) * (height - 18);
  values.forEach((v, i) => (i === 0 ? builder.moveTo(0, y(v)) : builder.lineTo(i * step, y(v))));
  return builder.detach();
}

/** Line and area chart (prototype `spark`): grid at quarters, area fades to clear, line draws in over 1.6 s. */
export function LineChart({
  values,
  compare,
  height = 120,
  color = CHART_COLORS.primary,
  accessibilityLabel,
  playKey,
}: LineChartProps) {
  const { colors, c } = useTheme();
  const [width, setWidth] = useState(0);
  const progress = useDrawIn(1600, 0, playKey);
  const areaOpacity = useDerivedValue(() => progress.value);

  const { line, area, comparison } = useMemo(() => {
    const all = [...values, ...(compare ?? [])];
    const max = Math.max(...all);
    const min = Math.min(...all) * 0.75;
    const stroke = linePath(values, width, height, min, max);
    const fill = Skia.PathBuilder.MakeFromPath(stroke)
      .lineTo(width, height)
      .lineTo(0, height)
      .close()
      .detach();
    return {
      line: stroke,
      area: fill,
      comparison: compare ? linePath(compare, width, height, min, max) : null,
    };
  }, [values, compare, width, height]);

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      style={{ height }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      {width > 0 ? (
        <Canvas style={{ width, height }}>
          {[0.25, 0.5, 0.75].map((f) => (
            <Line
              key={f}
              p1={vec(0, height * f)}
              p2={vec(width, height * f)}
              color={c.divider}
              strokeWidth={1}
            />
          ))}
          <Path path={area} opacity={areaOpacity}>
            <LinearGradient
              start={vec(0, 0)}
              end={vec(0, height)}
              colors={[withAlpha(color, 0.32), withAlpha(color, 0)]}
            />
          </Path>
          {comparison ? (
            <Path
              path={comparison}
              style="stroke"
              strokeWidth={2.2}
              color={CHART_COLORS.comparison}
              end={progress}
            >
              <DashPathEffect intervals={[5, 5]} />
            </Path>
          ) : null}
          <Path
            path={line}
            style="stroke"
            strokeWidth={2.6}
            strokeCap="round"
            strokeJoin="round"
            color={color}
            end={progress}
          />
        </Canvas>
      ) : (
        <View style={{ height, backgroundColor: colors.soft, borderRadius: 12 }} />
      )}
    </View>
  );
}
