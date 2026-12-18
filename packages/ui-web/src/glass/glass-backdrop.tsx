import { AMBIENT_BLOBS } from '@dhulai/tokens';

/**
 * Blob placement from the prototype (`.amb b:nth-child(n)`): size, edges and
 * the start offset in the 16 s drift loop. The same blobs as the mobile kit.
 */
const PLACEMENTS = [
  { size: 440, style: { top: -160, right: -160 }, delay: '0s' },
  { size: 380, style: { bottom: 20, left: -170 }, delay: '-5s' },
  { size: 300, style: { top: 330, right: -90 }, delay: '-9s' },
] as const;

function Blobs({ theme }: { theme: 'light' | 'dark' }) {
  return PLACEMENTS.map((placement, index) => {
    const blob = AMBIENT_BLOBS[theme][index];
    if (!blob) return null;
    return (
      <span
        key={index}
        className="motion-loop absolute animate-dh-drift rounded-full blur-[50px]"
        style={{
          ...placement.style,
          width: placement.size,
          height: placement.size,
          background: blob.color,
          opacity: blob.opacity,
          animationDelay: placement.delay,
        }}
      />
    );
  });
}

/**
 * Ice blue (light) or deep navy (dark) field with three softly drifting
 * blobs: the backdrop that every glass surface frosts. Place once per page,
 * first in the body. Drifting stops under Reduce Motion.
 */
export function GlassBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-field"
    >
      <div className="absolute inset-0 transition-opacity duration-500 dark:opacity-0">
        <Blobs theme="light" />
      </div>
      <div className="absolute inset-0 opacity-0 transition-opacity duration-500 dark:opacity-100">
        <Blobs theme="dark" />
      </div>
    </div>
  );
}
