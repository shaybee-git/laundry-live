/**
 * The Dhulai icon set, ported from the prototype (`IC` in
 * design/prototype/index.html): 24 × 24 grid, drawn with a 1.8 px rounded
 * stroke and no fill. Both UI kits render these shapes, so mobile and web
 * icons are identical. `trash2` is the prototype's alias of `del`.
 */
export type IconShape =
  | { readonly kind: 'path'; readonly d: string }
  | { readonly kind: 'circle'; readonly cx: number; readonly cy: number; readonly r: number }
  | {
      readonly kind: 'rect';
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
      readonly rx?: number;
    };

export const ICON_STROKE_WIDTH = 1.8;
export const ICON_VIEWBOX = 24;

export const ICONS = {
  home: [{ kind: 'path', d: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' }],
  bag: [
    { kind: 'path', d: 'M5 8h14l-1 12H6z' },
    { kind: 'path', d: 'M9 8V6a3 3 0 0 1 6 0v2' },
  ],
  user: [
    { kind: 'circle', cx: 12, cy: 8, r: 4 },
    { kind: 'path', d: 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6' },
  ],
  back: [{ kind: 'path', d: 'M15 5l-7 7 7 7' }],
  chev: [{ kind: 'path', d: 'M9 5l7 7-7 7' }],
  down: [{ kind: 'path', d: 'M6 9l6 6 6-6' }],
  plus: [{ kind: 'path', d: 'M12 5v14M5 12h14' }],
  minus: [{ kind: 'path', d: 'M5 12h14' }],
  x: [{ kind: 'path', d: 'M6 6l12 12M18 6 6 18' }],
  check: [{ kind: 'path', d: 'M5 12.5 10 17 19 7' }],
  search: [
    { kind: 'circle', cx: 11, cy: 11, r: 7 },
    { kind: 'path', d: 'm20 20-3.5-3.5' },
  ],
  bell: [
    { kind: 'path', d: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z' },
    { kind: 'path', d: 'M10 20a2 2 0 0 0 4 0' },
  ],
  pin: [
    { kind: 'path', d: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z' },
    { kind: 'circle', cx: 12, cy: 9.5, r: 2.5 },
  ],
  cal: [
    { kind: 'rect', x: 3.5, y: 5, width: 17, height: 15.5, rx: 3 },
    { kind: 'path', d: 'M3.5 10h17M8 3v4M16 3v4' },
  ],
  clock: [
    { kind: 'circle', cx: 12, cy: 12, r: 8.5 },
    { kind: 'path', d: 'M12 7.5V12l3 2' },
  ],
  tag: [
    { kind: 'path', d: 'M3 12V4h8l10 10-8 8z' },
    { kind: 'circle', cx: 7.5, cy: 8, r: 1.5 },
  ],
  card: [
    { kind: 'rect', x: 2.5, y: 5, width: 19, height: 14, rx: 3 },
    { kind: 'path', d: 'M2.5 10h19M6 15h4' },
  ],
  cash: [
    { kind: 'rect', x: 2.5, y: 6, width: 19, height: 12, rx: 2.5 },
    { kind: 'circle', cx: 12, cy: 12, r: 2.8 },
  ],
  wallet: [
    { kind: 'path', d: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1z' },
    { kind: 'path', d: 'M4 7l11-3v3' },
    { kind: 'circle', cx: 16, cy: 13.5, r: 1.2 },
  ],
  bike: [
    { kind: 'circle', cx: 6, cy: 17, r: 2.5 },
    { kind: 'circle', cx: 18, cy: 17, r: 2.5 },
    { kind: 'path', d: 'M8.5 17h7M14 17l-2-8h-3M16 9h2l2.5 6' },
  ],
  shirt: [{ kind: 'path', d: 'M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z' }],
  pants: [{ kind: 'path', d: 'M6 3h12l1 18h-5l-2-11-2 11H5z' }],
  kurta: [{ kind: 'path', d: 'M9 3h6l4 4-2 3-1-1v12H8V9L7 10 5 7zM12 3v6' }],
  suit: [{ kind: 'path', d: 'M8 3h8l3 4v14H5V7zM8 3l4 7 4-7M12 10v11' }],
  bed: [{ kind: 'path', d: 'M3 18V8M21 18v-5H3M3 13h18M7 13v-2a2 2 0 0 1 2-2h3v4' }],
  towel: [
    { kind: 'rect', x: 4, y: 4, width: 16, height: 16, rx: 3 },
    { kind: 'path', d: 'M4 9h16M8 4v5' },
  ],
  wash: [
    { kind: 'rect', x: 4, y: 3, width: 16, height: 18, rx: 3 },
    { kind: 'circle', cx: 12, cy: 13, r: 4.5 },
    { kind: 'path', d: 'M7.5 6.5h2' },
  ],
  iron: [
    { kind: 'path', d: 'M3 17h18l-1.5-5A5 5 0 0 0 14.7 8H8' },
    { kind: 'path', d: 'M3 17l1.5-4H18' },
  ],
  hanger: [
    { kind: 'path', d: 'M12 7a2 2 0 1 1 2-2' },
    { kind: 'path', d: 'M12 7v2L3 16a1 1 0 0 0 .6 1.8h16.8A1 1 0 0 0 21 16l-9-7' },
  ],
  truck: [
    { kind: 'path', d: 'M3 6h11v10H3zM14 10h4l3 3v3h-7' },
    { kind: 'circle', cx: 7, cy: 17.5, r: 2 },
    { kind: 'circle', cx: 17, cy: 17.5, r: 2 },
  ],
  sparkle: [
    {
      kind: 'path',
      d: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
    },
  ],
  phone: [
    {
      kind: 'path',
      d: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
    },
  ],
  chat: [{ kind: 'path', d: 'M4 5h16v11H9l-5 4z' }],
  lock: [
    { kind: 'rect', x: 5, y: 11, width: 14, height: 10, rx: 2.5 },
    { kind: 'path', d: 'M8 11V8a4 4 0 0 1 8 0v3' },
  ],
  shield: [{ kind: 'path', d: 'M12 3 4.5 6v6c0 4.5 3.2 8 7.5 9 4.3-1 7.5-4.5 7.5-9V6z' }],
  help: [
    { kind: 'circle', cx: 12, cy: 12, r: 9 },
    { kind: 'path', d: 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01' },
  ],
  logout: [{ kind: 'path', d: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10' }],
  edit: [{ kind: 'path', d: 'M4 20h4L19 9l-4-4L4 16z' }],
  gps: [
    { kind: 'circle', cx: 12, cy: 12, r: 7 },
    { kind: 'circle', cx: 12, cy: 12, r: 2.5 },
    { kind: 'path', d: 'M12 2v3M12 19v3M2 12h3M19 12h3' },
  ],
  nav: [{ kind: 'path', d: 'M3 11 21 3l-8 18-2-8z' }],
  chart: [{ kind: 'path', d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' }],
  users: [
    { kind: 'circle', cx: 9, cy: 8, r: 3.5 },
    { kind: 'path', d: 'M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5' },
    { kind: 'path', d: 'M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .5 3 2 3.5 5' },
  ],
  box: [
    { kind: 'path', d: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z' },
    { kind: 'path', d: 'M3 7.5 12 12l9-4.5M12 12v9' },
  ],
  camera: [
    { kind: 'path', d: 'M4 8h3l2-3h6l2 3h3v11H4z' },
    { kind: 'circle', cx: 12, cy: 13, r: 3.5 },
  ],
  star: [
    { kind: 'path', d: 'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
  ],
  gift: [
    { kind: 'rect', x: 3, y: 8, width: 18, height: 5, rx: 1 },
    {
      kind: 'path',
      d: 'M5 13v8h14v-8M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z',
    },
  ],
  power: [
    { kind: 'path', d: 'M12 3v9' },
    { kind: 'path', d: 'M6.3 6.8a8 8 0 1 0 11.4 0' },
  ],
  globe: [
    { kind: 'circle', cx: 12, cy: 12, r: 9 },
    {
      kind: 'path',
      d: 'M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
    },
  ],
  trend: [{ kind: 'path', d: 'M3 17l6-6 4 4 8-8M15 7h6v6' }],
  crown: [{ kind: 'path', d: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z' }],
  leaf: [
    { kind: 'path', d: 'M5 19C5 10 11 4 20 4c0 9-6 15-15 15z' },
    { kind: 'path', d: 'M5 19 13 11' },
  ],
  drop: [{ kind: 'path', d: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' }],
  heart: [
    { kind: 'path', d: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z' },
  ],
  scan: [{ kind: 'path', d: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8' }],
  route: [
    { kind: 'circle', cx: 6, cy: 18, r: 2.5 },
    { kind: 'circle', cx: 18, cy: 6, r: 2.5 },
    { kind: 'path', d: 'M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5' },
  ],
  copy: [
    { kind: 'rect', x: 8, y: 8, width: 12, height: 12, rx: 2.5 },
    { kind: 'path', d: 'M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3' },
  ],
  filter: [{ kind: 'path', d: 'M4 5h16l-6 8v6l-4-2v-4z' }],
  dots: [
    { kind: 'circle', cx: 5, cy: 12, r: 1.3 },
    { kind: 'circle', cx: 12, cy: 12, r: 1.3 },
    { kind: 'circle', cx: 19, cy: 12, r: 1.3 },
  ],
  layers: [
    { kind: 'path', d: 'm12 3 9 5-9 5-9-5z' },
    { kind: 'path', d: 'm3 13 9 5 9-5' },
  ],
  bolt: [{ kind: 'path', d: 'M13 3 5 13h6l-1 8 8-10h-6z' }],
  eye: [
    { kind: 'path', d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z' },
    { kind: 'circle', cx: 12, cy: 12, r: 3 },
  ],
  del: [
    { kind: 'path', d: 'M9 6h11v12H9l-6-6z' },
    { kind: 'path', d: 'm12 10 4 4M16 10l-4 4' },
  ],
  moon: [{ kind: 'path', d: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z' }],
  sun: [
    { kind: 'circle', cx: 12, cy: 12, r: 4 },
    {
      kind: 'path',
      d: 'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    },
  ],
  id: [
    { kind: 'rect', x: 3, y: 5, width: 18, height: 14, rx: 2.5 },
    { kind: 'circle', cx: 8.5, cy: 11, r: 2.2 },
    { kind: 'path', d: 'M5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 13.5h3' },
  ],
  ban: [
    { kind: 'circle', cx: 12, cy: 12, r: 9 },
    { kind: 'path', d: 'M5.6 5.6l12.8 12.8' },
  ],
  store: [{ kind: 'path', d: 'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6' }],
  trash2: [
    { kind: 'path', d: 'M9 6h11v12H9l-6-6z' },
    { kind: 'path', d: 'm12 10 4 4M16 10l-4 4' },
  ],
} as const satisfies Record<string, readonly IconShape[]>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

/** Icons that point along the reading direction and flip in right-to-left layouts. */
export const DIRECTIONAL_ICONS: ReadonlySet<IconName> = new Set<IconName>([
  'back',
  'chev',
  'logout',
]);
