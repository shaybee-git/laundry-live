import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Placeholder CNIC artwork (prototype `cnicArt`): front with photo and lines, back with barcode block. */
export function CnicCard({ side, width = 150 }: { side: 'front' | 'back'; width?: number }) {
  return (
    <Svg width={width} height={(width * 94) / 150} viewBox="0 0 150 94" accessible={false}>
      <Rect width={150} height={94} rx={10} fill="#E8F3EC" />
      <Path d="M0 10a10 10 0 0 1 10-10h130a10 10 0 0 1 10 10v8H0z" fill="#3F8F63" />
      {side === 'front' ? (
        <>
          <Rect x={10} y={26} width={34} height={42} rx={4} fill="#C8D7CE" />
          <Circle cx={27} cy={40} r={8} fill="#9DB3A6" />
          <Path d="M15 66c2-8 7-11 12-11s10 3 12 11z" fill="#9DB3A6" />
          {[26, 36, 46, 56, 66].map((y, i) => (
            <Rect
              key={y}
              x={52}
              y={y}
              width={[70, 50, 80, 40, 60][i]}
              height={5}
              rx={2.5}
              fill="#B5C8BC"
            />
          ))}
          <Rect x={10} y={78} width={90} height={7} rx={3} fill="#7FA990" />
        </>
      ) : (
        <>
          <Rect x={10} y={28} width={130} height={8} rx={3} fill="#B5C8BC" />
          <Rect x={10} y={42} width={100} height={6} rx={3} fill="#C8D7CE" />
          <Rect x={10} y={54} width={80} height={6} rx={3} fill="#C8D7CE" />
          <Rect x={104} y={58} width={36} height={28} rx={3} fill="#FFFFFF" stroke="#9DB3A6" />
        </>
      )}
    </Svg>
  );
}
