import {
  DIRECTIONAL_ICONS,
  ICONS,
  ICON_STROKE_WIDTH,
  ICON_VIEWBOX,
  type IconName,
} from '@dhulai/tokens';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useLocale } from '../i18n/locale-context';
import { useTheme } from '../theme/theme-context';

export const ICON_SIZES = { s: 18, m: 22, l: 28, xl: 36 } as const;

export interface IconProps {
  name: IconName;
  /** s 18 · m 22 (default) · l 28 · xl 36, or a number of points. */
  size?: keyof typeof ICON_SIZES | number;
  /** Defaults to the theme's ink colour. */
  color?: string;
  /** Fill the shape (used for the selected star). */
  filled?: boolean;
}

/**
 * Decorative by default: the button or row around an icon carries the
 * accessibility label, so the icon itself is hidden from screen readers.
 */
export function Icon({ name, size = 'm', color, filled = false }: IconProps) {
  const { colors } = useTheme();
  const { direction } = useLocale();
  const px = typeof size === 'number' ? size : ICON_SIZES[size];
  const stroke = color ?? colors.ink;
  const flip = direction === 'rtl' && DIRECTIONAL_ICONS.has(name);

  return (
    <Svg
      width={px}
      height={px}
      viewBox={`0 0 ${ICON_VIEWBOX} ${ICON_VIEWBOX}`}
      fill={filled ? stroke : 'none'}
      stroke={stroke}
      strokeWidth={ICON_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {ICONS[name].map((shape, index) => {
        const key = `${shape.kind}-${index}`;
        switch (shape.kind) {
          case 'path':
            return <Path key={key} d={shape.d} />;
          case 'circle':
            return <Circle key={key} cx={shape.cx} cy={shape.cy} r={shape.r} />;
          case 'rect':
            return (
              <Rect
                key={key}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                rx={shape.rx}
              />
            );
        }
      })}
    </Svg>
  );
}
