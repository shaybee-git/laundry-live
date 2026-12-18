import { memo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTheme } from '../theme/theme-context';

/** The drawing's own size; screens show a window onto it. */
export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 1300;

const PALETTE = {
  light: {
    ground: '#E8EEF8',
    park: '#D0E6D4',
    blockA: '#DEE6F3',
    blockB: '#DAE2F0',
    river: '#BCD6F6',
    road: '#FFFFFF',
    highway: '#C9D8FF',
  },
  // The prototype inverts the light map for dark mode; these are those colours.
  dark: {
    ground: '#1A2440',
    park: '#1D3A35',
    blockA: '#223052',
    blockB: '#1F2C4C',
    river: '#1B3A66',
    road: '#2D3B60',
    highway: '#3A5294',
  },
} as const;

interface Block {
  x: number;
  y: number;
  tone: 'park' | 'blockA' | 'blockB';
}

// Same seeded layout as the prototype's `mapSVG`, so screens look identical.
const BLOCKS: readonly Block[] = (() => {
  let seed = 7;
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const blocks: Block[] = [];
  for (let x = 0; x < MAP_WIDTH; x += 110) {
    for (let y = 0; y < MAP_HEIGHT; y += 100) {
      const v = next();
      blocks.push({ x: x + 9, y: y + 9, tone: v > 0.86 ? 'park' : v > 0.5 ? 'blockA' : 'blockB' });
    }
  }
  return blocks;
})();

const ROADS_X = Array.from({ length: Math.ceil(MAP_WIDTH / 110) }, (_, i) => i * 110 + 4);
const ROADS_Y = Array.from({ length: Math.ceil(MAP_HEIGHT / 100) }, (_, i) => i * 100 + 4);

export interface MapDrawingProps {
  /** Where the drawing's top-left sits inside its container (the prototype uses −200, −200). */
  offset?: { x: number; y: number };
  style?: ViewStyle;
}

/**
 * The prototype's stylised street map. Stands in for Google Maps until
 * Phase 8, so tracking and address screens match the design pixel for pixel.
 */
export const MapDrawing = memo(function MapDrawing({
  offset = { x: -200, y: -200 },
  style,
}: MapDrawingProps) {
  const { scheme } = useTheme();
  const p = PALETTE[scheme];
  return (
    <View style={[styles.clip, { backgroundColor: p.ground }, style]} pointerEvents="none">
      <Svg
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        style={{ position: 'absolute', left: offset.x, top: offset.y }}
      >
        <Rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={p.ground} />
        {BLOCKS.map((b) => (
          <Rect
            key={`${b.x}-${b.y}`}
            x={b.x}
            y={b.y}
            width={92}
            height={82}
            rx={10}
            fill={p[b.tone]}
          />
        ))}
        <Path
          d="M-20 320C200 440 360 580 520 720S780 1000 920 1120"
          stroke={p.river}
          strokeWidth={42}
          fill="none"
        />
        {ROADS_X.map((x) => (
          <Path key={`x${x}`} d={`M${x} 0V${MAP_HEIGHT}`} stroke={p.road} strokeWidth={9} />
        ))}
        {ROADS_Y.map((y) => (
          <Path key={`y${y}`} d={`M0 ${y}H${MAP_WIDTH}`} stroke={p.road} strokeWidth={9} />
        ))}
        <Path d={`M0 1150 ${MAP_WIDTH} 170`} stroke={p.road} strokeWidth={20} />
        <Path d={`M0 1150 ${MAP_WIDTH} 170`} stroke={p.highway} strokeWidth={12} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  clip: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
});
