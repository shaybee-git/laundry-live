import { Canvas, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia';
import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';
import { useLocale } from '../i18n/locale-context';
import { useTheme } from '../theme/theme-context';
import { CHART_COLORS } from './chart-colors';
import { useDrawIn } from './use-draw-in';

export interface GradientBarProps {
  /** 0–100. */
  percent: number;
  height?: number;
  radius?: number;
  playKey?: unknown;
}

/** A track with a blue gradient fill that grows from the reading start (1 s). */
export function GradientBar({ percent, height = 8, radius = 9, playKey }: GradientBarProps) {
  const { colors } = useTheme();
  const { direction } = useLocale();
  const [width, setWidth] = useState(0);
  const progress = useDrawIn(1000, 0, playKey);
  const full = (Math.max(0, Math.min(100, percent)) / 100) * width;
  const fillWidth = useDerivedValue(() => full * progress.value);
  const x = useDerivedValue(() => (direction === 'rtl' ? width - fillWidth.value : 0));
  const r = Math.min(radius, height / 2);

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: r, backgroundColor: colors.soft, overflow: 'hidden' }}
    >
      {width > 0 ? (
        <Canvas style={{ width, height }}>
          <RoundedRect x={x} y={0} width={fillWidth} height={height} r={r}>
            <LinearGradient
              start={vec(direction === 'rtl' ? width : 0, 0)}
              end={vec(direction === 'rtl' ? width - full : full, 0)}
              colors={[...CHART_COLORS.barGradient]}
            />
          </RoundedRect>
        </Canvas>
      ) : null}
    </View>
  );
}
