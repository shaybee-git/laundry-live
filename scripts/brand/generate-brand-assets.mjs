/**
 * Generates every brand asset from two sources of truth:
 *  - the hanger mark (copied from the prototype's `mark()` function, viewBox 0 0 64 48)
 *  - design/brand/dhulai-wordmark.svg ("Dhulai" in Outfit Bold, outlined)
 *
 * Run from the repo root: `pnpm brand:assets`. Outputs are committed.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = (...parts) => join(ROOT, ...parts);

// Colours from master prompt §4 and the prototype (.appic, partner login, kit icons).
const C = {
  electric: '#315CF5',
  electricDark: '#4C74FF',
  navy: '#172554',
  deepNavy: '#0B1533',
  partnerNavy: '#13204A',
  ice: '#EAF1FF',
  white: '#FFFFFF',
  slate: '#64748B',
  iconTop: '#4A72FF',
  iconBottom: '#2448D8',
  mutedDark: '#C7D6FF',
};

/** Hanger mark paths (prototype `mark(w, c, bg)`); `bg` colours the highlight line. */
const markPaths = (color, highlight) => `
  <path d="M32 17c0-4 5-5 5-9a5 5 0 0 0-9.6-1.9" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M32 16 7 33c-3.6 2.4-2 6.6 2 5.7C21 36 33 34 56 38c4 .7 5.6-3.6 2.2-5.6Z" fill="${color}"/>
  ${highlight ? `<path d="M14 35c10-2.4 22-3 36-.6" stroke="${highlight}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>` : ''}`;

// Visual bounds of the mark inside its 64×48 box (including stroke caps).
const MARK_BOX = { x: 4.2, y: 0.8, w: 56.6, h: 38.4 };

/** Places the mark centred at (cx, cy) with the given width. */
function placedMark({ cx, cy, width, color, highlight }) {
  const s = width / MARK_BOX.w;
  const tx = cx - (MARK_BOX.x + MARK_BOX.w / 2) * s;
  const ty = cy - (MARK_BOX.y + MARK_BOX.h / 2) * s;
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})">${markPaths(color, highlight)}</g>`;
}

const wordmarkSvg = readFileSync(out('design/brand/dhulai-wordmark.svg'), 'utf8');
const WORDMARK_D = /\sd="([^"]+)"/.exec(wordmarkSvg)[1];
const WORDMARK = { w: 283.2, cap: 70.6 };

const svgDoc = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;

const gradient = (id, top, bottom) =>
  // CSS linear-gradient(160deg, top, bottom)
  `<linearGradient id="${id}" x1="0.33" y1="0.03" x2="0.67" y2="0.97"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

const fontFiles = [
  require.resolve('@expo-google-fonts/outfit/700Bold/Outfit_700Bold.ttf'),
  require.resolve('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
];

function png(svg, file, width) {
  const resvg = new Resvg(svg, {
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Inter' },
  });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, resvg.render().asPng());
}

function text(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/** ICO file holding PNG images (supported by every current browser). */
function ico(file, svg, sizes) {
  const images = sizes.map((size) =>
    new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng(),
  );
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((image, i) => {
    const size = sizes[i];
    const entry = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });
  writeFileSync(file, Buffer.concat([header, ...images]));
}

// ---------------------------------------------------------------- logos (SVG)
function logo(markColor, wordColor, highlight) {
  const h = 48;
  const markW = 64;
  const gap = 10;
  const scale = 40 / WORDMARK.cap; // cap height 40 next to a 48-high mark
  const wordW = WORDMARK.w * scale;
  const width = markW + gap + wordW;
  const baseline = 41;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width.toFixed(1)} ${h}" role="img" aria-label="Dhulai">${markPaths(markColor, highlight)}<path fill="${wordColor}" transform="translate(${markW + gap} ${baseline}) scale(${scale.toFixed(4)})" d="${WORDMARK_D}"/></svg>\n`;
}

const markOnly = (color, highlight) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48" role="img" aria-label="Dhulai">${markPaths(color, highlight)}</svg>\n`;

text(out('design/brand/dhulai-mark.svg'), markOnly(C.electric, C.white));
text(out('design/brand/dhulai-mark-navy.svg'), markOnly(C.navy, C.white));
text(out('design/brand/dhulai-mark-white.svg'), markOnly(C.white, C.electric));
text(out('design/brand/dhulai-logo.svg'), logo(C.electric, C.electric, C.white));
text(out('design/brand/dhulai-logo-navy.svg'), logo(C.navy, C.navy, C.ice));
text(out('design/brand/dhulai-logo-white.svg'), logo(C.white, C.white, C.navy));

// ------------------------------------------------------------ mobile app icons
/**
 * Per-app icon styles (proposal, see docs/DECISIONS.md):
 *  customer: electric-blue gradient + white mark (prototype `.appic`)
 *  partner:  navy gradient + white mark (prototype partner sign-in)
 *  admin:    white + navy mark (prototype UI kit, second icon)
 */
const APPS = {
  customer: {
    bg: [C.iconTop, C.iconBottom],
    mark: C.white,
    highlight: C.iconBottom,
    darkMark: C.electricDark,
  },
  partner: {
    bg: [C.partnerNavy, C.deepNavy],
    mark: C.white,
    highlight: C.partnerNavy,
    darkMark: C.mutedDark,
  },
  admin: { bg: [C.white, C.white], mark: C.navy, highlight: C.white, darkMark: C.white },
};

const S = 1024;
for (const [app, style] of Object.entries(APPS)) {
  const dir = (f) => out('apps', app, 'assets', 'images', f);
  const bgDefs = gradient('bg', style.bg[0], style.bg[1]);
  const bgRect = `<rect width="${S}" height="${S}" fill="url(#bg)"/>`;
  const big = (color, highlight) =>
    placedMark({ cx: S / 2, cy: S / 2, width: 640, color, highlight });
  const adaptive = (color, highlight) =>
    placedMark({ cx: S / 2, cy: S / 2, width: 430, color, highlight });

  png(svgDoc(S, S, bgRect + big(style.mark, style.highlight), bgDefs), dir('icon.png'));
  // iOS 18 dark and tinted icons: transparent background, the system adds its own.
  png(svgDoc(S, S, big(style.darkMark, null)), dir('icon-dark.png'));
  png(svgDoc(S, S, big('#FFFFFF', null)), dir('icon-tinted.png'));
  // Android adaptive icon layers (108 dp canvas, mark inside the 66 dp safe zone).
  png(svgDoc(S, S, adaptive(style.mark, style.highlight)), dir('adaptive-foreground.png'));
  png(svgDoc(S, S, bgRect, bgDefs), dir('adaptive-background.png'));
  png(svgDoc(S, S, adaptive('#FFFFFF', null)), dir('adaptive-monochrome.png'));
  // Splash: mark on the theme field colour (set in app.config.ts).
  png(svgDoc(S, S, big(C.electric, C.ice)), dir('splash-icon.png'));
  png(svgDoc(S, S, big(C.white, C.deepNavy)), dir('splash-icon-dark.png'));
}

// ------------------------------------------------------------------------ web
const webApp = (f) => out('apps', 'web', 'src', 'app', f);
const roundedIcon = (size) =>
  svgDoc(
    size,
    size,
    `<rect width="${size}" height="${size}" rx="${size * 0.225}" fill="url(#bg)"/>${placedMark({ cx: size / 2, cy: size / 2, width: size * 0.66, color: C.white, highlight: C.iconBottom })}`,
    gradient('bg', C.iconTop, C.iconBottom),
  );
text(webApp('icon.svg'), roundedIcon(64));
ico(webApp('favicon.ico'), roundedIcon(64), [16, 32, 48]);
png(
  svgDoc(
    180,
    180,
    `<rect width="180" height="180" fill="url(#bg)"/>${placedMark({ cx: 90, cy: 90, width: 112, color: C.white, highlight: C.iconBottom })}`,
    gradient('bg', C.iconTop, C.iconBottom),
  ),
  webApp('apple-icon.png'),
);
text(out('apps/web/public/brand/dhulai-logo.svg'), logo(C.electric, C.electric, C.white));
text(out('apps/web/public/brand/dhulai-logo-white.svg'), logo(C.white, C.white, C.navy));

// Open Graph image, 1200×630: ice-blue field with the drifting light blobs,
// logo, and the hero line from the prototype website.
const ogDefs = `<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>`;
const og = svgDoc(
  1200,
  630,
  `<rect width="1200" height="630" fill="${C.ice}"/>
  <g filter="url(#blur)">
    <circle cx="1080" cy="40" r="230" fill="#315CF5" opacity=".55"/>
    <circle cx="40" cy="600" r="210" fill="#7FA8FF" opacity=".7"/>
    <circle cx="1020" cy="560" r="170" fill="#7DD3FC" opacity=".45"/>
  </g>
  ${placedMark({ cx: 132, cy: 150, width: 104, color: C.electric, highlight: C.white })}
  <path fill="${C.electric}" transform="translate(200 172) scale(${(52 / WORDMARK.cap).toFixed(4)})" d="${WORDMARK_D}"/>
  <text x="80" y="370" font-family="Outfit" font-weight="700" font-size="96" letter-spacing="-2.9" fill="${C.navy}">Dhulai, ab asaan.</text>
  <text x="80" y="440" font-family="Inter" font-size="30" fill="${C.slate}">Laundry, dry cleaning and ironing, picked up from your door</text>
  <text x="80" y="482" font-family="Inter" font-size="30" fill="${C.slate}">and back on the slot you choose.</text>`,
  ogDefs,
);
png(og, webApp('opengraph-image.png'));

process.stdout.write('Brand assets generated.\n');
