import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

/** Four folded towels, top to bottom: y, face colour, fold colour (prototype `towels()`). */
const TOWELS: readonly [number, string, string][] = [
  [118, '#FFFFFF', '#DCE6FF'],
  [86, '#315CF5', '#2448D8'],
  [54, '#FFFFFF', '#DCE6FF'],
  [22, '#4A72FF', '#315CF5'],
];

/** Stack of folded towels with a sprig, from the prototype. */
export function Towels({ width = 220 }: { width?: number }) {
  return (
    <Svg width={width} height={(width * 170) / 240} viewBox="0 0 240 170" accessible={false}>
      <Ellipse cx={120} cy={160} rx={104} ry={8} fill="#111C44" opacity={0.14} />
      {TOWELS.map(([y, face, fold]) => (
        <G key={y}>
          <Rect x={22} y={y} width={196} height={34} rx={14} fill={face} />
          <Path d={`M22 ${y + 12}q0-12 14-12h14v34H36q-14 0-14-12z`} fill={fold} />
          <Path
            d={`M60 ${y + 10}h142M60 ${y + 18}h142M60 ${y + 26}h142`}
            stroke={fold}
            strokeWidth={1.6}
            strokeDasharray="2 5"
          />
        </G>
      ))}
      <G transform="translate(168 0)">
        <Path d="M16 30C12 15 22 3 40 0c2 16-8 28-24 30z" fill="#6E946B" />
        <Path d="M16 30C3 27-3 14 1 2c12 4 19 14 15 28z" fill="#9DB8FF" />
        <Path d="M16 32 29 9" stroke="#3F6B4E" strokeWidth={1.6} />
      </G>
    </Svg>
  );
}
