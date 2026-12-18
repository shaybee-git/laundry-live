import { NATIVE_FONT_FACES, TYPE_SCALE, type TypeRole, URDU_SIZE_FACTOR } from '@dhulai/tokens';
import { Children, type ReactNode, isValidElement } from 'react';
import {
  Text as NativeText,
  type TextProps as NativeTextProps,
  type TextStyle,
} from 'react-native';
import { useLocale } from '../i18n/locale-context';
import { useTheme } from '../theme/theme-context';

type Weight = 400 | 500 | 600 | 700 | 800;
type Tone = 'ink' | 'muted' | 'primary' | 'on-primary';

export interface TextProps extends NativeTextProps {
  /** Type role from the scale: Display 44, Title 34, Heading 21, Label 17, Body 15, Caption 13. */
  variant?: TypeRole;
  /** Override the role's weight. */
  weight?: Weight;
  /** Theme colour, or any colour string. */
  tone?: Tone | (string & {});
  /** Equal-width digits for prices and counters. */
  tabular?: boolean;
  /** Logical alignment that follows the reading direction. */
  align?: 'start' | 'center' | 'end';
}

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Nastaliq has tall ascenders and descenders; it needs more line height. */
const URDU_LINE_HEIGHT = 1.9;

function hasArabicScript(node: ReactNode): boolean {
  let found = false;
  Children.forEach(node, (child) => {
    if (found) return;
    if (typeof child === 'string') found = ARABIC_SCRIPT.test(child);
    else if (isValidElement<{ children?: ReactNode }>(child))
      found = hasArabicScript(child.props.children);
  });
  return found;
}

const isTone = (value: string): value is Tone =>
  value === 'ink' || value === 'muted' || value === 'primary' || value === 'on-primary';

function face(family: keyof typeof NATIVE_FONT_FACES, weight: Weight): string {
  const faces: Record<number, string> = NATIVE_FONT_FACES[family];
  return faces[weight] ?? faces[700] ?? NATIVE_FONT_FACES.body[400];
}

/**
 * Text in the Dhulai type scale. Urdu content switches to Noto Nastaliq Urdu
 * at 1.15× size with taller lines; alignment follows the layout direction.
 */
export function Text({
  variant = 'body',
  weight,
  tone = 'ink',
  tabular = false,
  align,
  style,
  children,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const { direction } = useLocale();
  const role = TYPE_SCALE[variant];
  const resolvedWeight = weight ?? role.weight;
  const urdu = hasArabicScript(children);
  const size = urdu ? Math.round(role.size * URDU_SIZE_FACTOR) : role.size;

  const toneColour = isTone(tone) ? colors[tone] : tone;
  const textAlign: TextStyle['textAlign'] =
    align === 'center' ? 'center' : (align === 'end') === (direction === 'rtl') ? 'left' : 'right';

  const base: TextStyle = {
    fontFamily: urdu
      ? resolvedWeight >= 600
        ? NATIVE_FONT_FACES.urdu[700]
        : NATIVE_FONT_FACES.urdu[400]
      : face(role.family, resolvedWeight),
    fontSize: size,
    lineHeight: Math.round(size * (urdu ? URDU_LINE_HEIGHT : role.lineHeight)),
    letterSpacing: urdu ? 0 : role.letterSpacing * size,
    color: toneColour,
    textAlign,
    writingDirection: direction,
    fontVariant: tabular ? ['tabular-nums'] : undefined,
  };

  return (
    <NativeText maxFontSizeMultiplier={2} style={[base, style]} {...rest}>
      {children}
    </NativeText>
  );
}
