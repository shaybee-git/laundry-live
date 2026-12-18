import { BRAND } from '@dhulai/tokens';
import Svg, { Path } from 'react-native-svg';

export interface BrandMarkProps {
  /** Width in points; height is 3/4 of it. */
  width?: number;
  color?: string;
  /** Colour of the highlight stroke (the surface behind the mark). */
  background?: string;
}

/** The Dhulai hanger mark (prototype `mark()`). */
export function BrandMark({
  width = 44,
  color = BRAND.electricBlue,
  background = BRAND.white,
}: BrandMarkProps) {
  return (
    <Svg width={width} height={width * 0.75} viewBox="0 0 64 48" accessible={false}>
      <Path
        d="M32 17c0-4 5-5 5-9a5 5 0 0 0-9.6-1.9"
        fill="none"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      <Path
        d="M32 16 7 33c-3.6 2.4-2 6.6 2 5.7C21 36 33 34 56 38c4 .7 5.6-3.6 2.2-5.6Z"
        fill={color}
      />
      <Path
        d="M14 35c10-2.4 22-3 36-.6"
        stroke={background}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        opacity={0.55}
      />
    </Svg>
  );
}
