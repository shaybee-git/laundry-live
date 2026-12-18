import { type TypeRole } from '@dhulai/tokens';
import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Dhulai's own type scale and radii. Without them tailwind-merge reads
// `text-title` as a colour, so `text-ink` would silently drop the size.
const TYPE_ROLES = [
  'display',
  'title',
  'heading',
  'label',
  'body',
  'caption',
] as const satisfies readonly TypeRole[];
const RADII = ['chip', 'input', 'card', 'sheet', 'sheet-large', 'pill'] as const;

const twMerge = extendTailwindMerge({
  extend: { theme: { text: [...TYPE_ROLES], radius: [...RADII] } },
});

/** Joins class names and lets later Tailwind classes win over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
