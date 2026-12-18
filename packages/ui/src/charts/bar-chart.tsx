import { Canvas, Group, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia';
import { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';
import { Text } from '../components/text';
import { CHART_COLORS } from './chart-colors';
import { useDrawIn } from './use-draw-in';

export interface BarChartProps {
  values: readonly number[];
  /** Index of the highlighted bar (gradient); the others are a soft blue. */
  highlight?: number;
  /** Labels under the bars; empty strings leave a gap. */
  labels?: readonly string[];
  height?: number;
  accessibilityLabel: string;
  playKey?: unknown;
}

const GAP = 5;
const LABEL_HEIGHT = 18;
const MIN_BAR = 4;

function Bar({
  x,
  width,
  fullHeight,
  bottom,
  index,
  progress,
  highlighted,
}: {
  x: number;
  width: number;
  fullHeight: number;
  bottom: number;
  index: number;
  progress: SharedValue<number>;
  highlighted: boolean;
}) {
  // Bars grow from the bottom one after another (35 ms stagger, 0.8 s each).
  const grown = useDerivedValue(() => {
    const local = Math.min(1, Math.max(0, (progress.value * 1.6 - index * 0.035) / 0.8));
    return fullHeight * local;
  });
  const y = useDerivedValue(() => bottom - grown.value);
  return (
    <RoundedRect
      x={x}
      y={y}
      width={width}
      height={grown}
      r={7}
      color={highlighted ? undefined : CHART_COLORS.barMuted}
    >
      {highlighted ? (
        <LinearGradient
          start={vec(0, bottom - fullHeight)}
          end={vec(0, bottom)}
          colors={[...CHART_COLORS.barGradient]}
        />
      ) : null}
    </RoundedRect>
  );
}

/** Vertical bars (prototype `vbars`), e.g. orders by hour. */
export function BarChart({
  values,
  highlight = -1,
  labels,
  height = 110,
  accessibilityLabel,
  playKey,
}: BarChartProps) {
  const [width, setWidth] = useState(0);
  const progress = useDrawIn(1600, 0, playKey);
  const plot = height - (labels ? LABEL_HEIGHT : 0);
  const max = Math.max(...values, 1);
  const barWidth = values.length ? (width - GAP * (values.length - 1)) / values.length : 0;

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      {width > 0 ? (
        <Canvas style={{ width, height: plot }}>
          <Group>
            {values.map((v, i) => (
              <Bar
                key={i}
                x={i * (barWidth + GAP)}
                width={barWidth}
                fullHeight={Math.max(MIN_BAR, (v / max) * plot)}
                bottom={plot}
                index={i}
                progress={progress}
                highlighted={i === highlight}
              />
            ))}
          </Group>
        </Canvas>
      ) : (
        <View style={{ height: plot }} />
      )}
      {labels ? (
        <View style={styles.labels}>
          {labels.map((label, i) => (
            <Text key={i} variant="caption" tone="muted" align="center" style={styles.label}>
              {label}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Time runs left to right in both directions, like the bars on the canvas.
  labels: {
    flexDirection: 'row',
    direction: 'ltr',
    gap: GAP,
    height: LABEL_HEIGHT,
    alignItems: 'flex-end',
  },
  label: { flex: 1, fontSize: 10, lineHeight: 12 },
});
