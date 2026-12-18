import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

/** Sparkles around the shirt: x, y and arm length (prototype `shirt()`). */
const SPARKLES: readonly [number, number, number][] = [
  [30, 58, 11],
  [228, 44, 13],
  [218, 176, 8],
  [44, 182, 7],
  [242, 96, 6],
  [60, 24, 6],
];

const sparkle = ([x, y, r]: [number, number, number]): string =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`;

/** Blue shirt with a hanger badge inside an orbit ring, from the prototype. */
export function ShirtOrbit({ width = 220 }: { width?: number }) {
  const gradientId = `shirt-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={width} height={(width * 220) / 260} viewBox="0 0 260 220" accessible={false}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5B82FF" />
          <Stop offset="1" stopColor="#2448D8" />
        </LinearGradient>
      </Defs>
      <Ellipse
        cx={130}
        cy={140}
        rx={118}
        ry={36}
        fill="none"
        stroke="#9DB8FF"
        strokeWidth={12}
        opacity={0.45}
        transform="rotate(-10 130 140)"
      />
      <Path
        d="M92 44 113 34q17 14 34 0l21 10 38 24-15 38-21-10v78q-44 10-88 0V96l-21 10-15-38z"
        fill={`url(#${gradientId})`}
      />
      <Path d="M92 44l-38 24 6 14 34-22z" fill="#fff" opacity={0.12} />
      <Path d="M113 34q17 30 34 0l-7-5q-10 16-20 0z" fill="#172554" />
      <Path d="M130 50v38" stroke="#172554" strokeWidth={3} strokeLinecap="round" />
      <Circle cx={130} cy={62} r={3} fill="#fff" />
      <Circle cx={130} cy={76} r={3} fill="#fff" />
      <Path
        d="M152 100c0-3 3-4 3-6a3 3 0 0 0-5.8-1.2M152 100l-10 7c-1.4 1-.8 3 .9 2.7 6-1 12-1 18.2.2 1.7.3 2.4-1.7.9-2.6z"
        fill="none"
        stroke="#fff"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.8 160.5A118 36 -10 0 0 246.2 119.5"
        fill="none"
        stroke="#C7D6FF"
        strokeWidth={12}
        strokeLinecap="round"
      />
      {SPARKLES.map((s) => (
        <Path key={`${s[0]}-${s[1]}`} d={sparkle(s)} fill="#fff" />
      ))}
    </Svg>
  );
}
