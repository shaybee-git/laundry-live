import { type TypeRole } from '@dhulai/tokens';
import { type CSSProperties, type ElementType, type ReactNode } from 'react';
import { cn } from '../lib/cn';

type Weight = 400 | 500 | 600 | 700 | 800;
type Tone = 'ink' | 'muted' | 'primary' | 'on-primary';

export interface TextProps {
  /** Type role from the scale: Display 44, Title 34, Heading 21, Label 17, Body 15, Caption 13. */
  variant?: TypeRole;
  /** Override the role's weight. */
  weight?: Weight;
  /** Theme colour, or any CSS colour. */
  tone?: Tone | (string & {});
  /** Equal-width digits for prices and counters. */
  tabular?: boolean;
  /** Logical alignment that follows the reading direction. */
  align?: 'start' | 'center' | 'end';
  /** Element to render; `span` by default. */
  as?: ElementType;
  id?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

const ROLE: Record<TypeRole, string> = {
  display: 'font-display text-display',
  title: 'font-display text-title',
  heading: 'font-display text-heading',
  label: 'font-display text-label',
  body: 'font-body text-body',
  caption: 'font-body text-caption',
};
const WEIGHT: Record<Weight, string> = {
  400: 'font-normal',
  500: 'font-medium',
  600: 'font-semibold',
  700: 'font-bold',
  800: 'font-extrabold',
};
const TONE: Record<Tone, string> = {
  ink: 'text-ink',
  muted: 'text-muted',
  primary: 'text-primary',
  'on-primary': 'text-on-primary',
};
const ALIGN = { start: 'text-start', center: 'text-center', end: 'text-end' } as const;
const isTone = (value: string): value is Tone => value in TONE;

/** Text on the Dhulai type scale. Urdu text picks the Nastaliq face through `:lang(ur)`. */
export function Text({
  variant = 'body',
  weight,
  tone = 'ink',
  tabular = false,
  align,
  as: Tag = 'span',
  id,
  className,
  style,
  children,
}: TextProps) {
  return (
    <Tag
      id={id}
      className={cn(
        ROLE[variant],
        weight ? WEIGHT[weight] : null,
        isTone(tone) ? TONE[tone] : null,
        tabular && 'tabular-nums',
        align ? ALIGN[align] : null,
        className,
      )}
      style={isTone(tone) ? style : { color: tone, ...style }}
    >
      {children}
    </Tag>
  );
}
