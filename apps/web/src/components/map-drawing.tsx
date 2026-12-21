import { memo } from 'react';

/** The drawing's own size; pages show a window onto it. */
export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 1300;

type Tone = 'park' | 'blockA' | 'blockB';

// Same seeded layout as the prototype's `mapSVG` and the mobile MapDrawing.
const BLOCKS: readonly { x: number; y: number; tone: Tone }[] = (() => {
  let seed = 7;
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const blocks: { x: number; y: number; tone: Tone }[] = [];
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

// Light colours from the prototype; dark ones are its inverted map.
const FILL: Record<Tone | 'ground' | 'river' | 'road' | 'highway', string> = {
  ground: 'fill-[#E8EEF8] dark:fill-[#1A2440]',
  park: 'fill-[#D0E6D4] dark:fill-[#1D3A35]',
  blockA: 'fill-[#DEE6F3] dark:fill-[#223052]',
  blockB: 'fill-[#DAE2F0] dark:fill-[#1F2C4C]',
  river: 'stroke-[#BCD6F6] dark:stroke-[#1B3A66]',
  road: 'stroke-white dark:stroke-[#2D3B60]',
  highway: 'stroke-[#C9D8FF] dark:stroke-[#3A5294]',
};

/**
 * The prototype's stylised street map. Stands in for Google Maps until
 * Phase 8. Fills its parent; `offset` places the drawing's top-left corner.
 */
export const MapDrawing = memo(function MapDrawing({
  offset = { x: -200, y: -200 },
}: {
  offset?: { x: number; y: number };
}) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-[#E8EEF8] dark:bg-[#1A2440]"
    >
      <svg
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="absolute max-w-none"
        style={{ left: offset.x, top: offset.y }}
      >
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} className={FILL.ground} />
        {BLOCKS.map((b) => (
          <rect
            key={`${b.x}-${b.y}`}
            x={b.x}
            y={b.y}
            width={92}
            height={82}
            rx={10}
            className={FILL[b.tone]}
          />
        ))}
        <path
          d="M-20 320C200 440 360 580 520 720S780 1000 920 1120"
          strokeWidth={42}
          fill="none"
          className={FILL.river}
        />
        {ROADS_X.map((x) => (
          <path key={`x${x}`} d={`M${x} 0V${MAP_HEIGHT}`} strokeWidth={9} className={FILL.road} />
        ))}
        {ROADS_Y.map((y) => (
          <path key={`y${y}`} d={`M0 ${y}H${MAP_WIDTH}`} strokeWidth={9} className={FILL.road} />
        ))}
        <path d={`M0 1150 ${MAP_WIDTH} 170`} strokeWidth={20} className={FILL.road} />
        <path d={`M0 1150 ${MAP_WIDTH} 170`} strokeWidth={12} className={FILL.highway} />
      </svg>
    </div>
  );
});
