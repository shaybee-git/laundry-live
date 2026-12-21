import {
  DIRECTIONAL_ICONS,
  ICON_STROKE_WIDTH,
  ICON_VIEWBOX,
  ICONS,
  type IconName,
} from '@dhulai/tokens';
import { cn } from '../lib/cn';

export const ICON_SIZES = { s: 18, m: 22, l: 28, xl: 36 } as const;

export interface IconProps {
  name: IconName;
  /** s 18 · m 22 (default) · l 28 · xl 36, or a number of pixels. */
  size?: keyof typeof ICON_SIZES | number;
  /** Any CSS colour; defaults to the text colour around it. */
  color?: string;
  /** Fill the shape (used for the selected star). */
  filled?: boolean;
  className?: string;
}

/**
 * One icon from the shared Dhulai set (the same shapes as the mobile kit).
 * Icons are decoration: the control around them carries the label.
 * Arrows and chevrons mirror in right-to-left pages.
 */
export function Icon({ name, size = 'm', color, filled = false, className }: IconProps) {
  const px = typeof size === 'number' ? size : ICON_SIZES[size];
  return (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${ICON_VIEWBOX} ${ICON_VIEWBOX}`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={ICON_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={color ? { color } : undefined}
      className={cn('shrink-0', DIRECTIONAL_ICONS.has(name) && 'rtl:-scale-x-100', className)}
    >
      {ICONS[name].map((shape, index) =>
        shape.kind === 'path' ? (
          <path key={index} d={shape.d} />
        ) : shape.kind === 'circle' ? (
          <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} />
        ) : (
          <rect
            key={index}
            x={shape.x}
            y={shape.y}
            width={shape.width}
            height={shape.height}
            rx={shape.rx}
          />
        ),
      )}
    </svg>
  );
}
