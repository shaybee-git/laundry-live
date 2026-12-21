import { ICON_NAMES, type IconName } from '@dhulai/tokens';

const KNOWN = new Set<string>(ICON_NAMES);

/** API icon names are plain strings; anything unknown falls back to a shirt. */
export const asIcon = (name: string, fallback: IconName = 'shirt'): IconName =>
  KNOWN.has(name) ? (name as IconName) : fallback;
