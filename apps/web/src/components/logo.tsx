import { BrandMark } from '@dhulai/ui-web';

/** Hanger mark and wordmark (prototype header, footer and sidebar). */
export function Logo({
  tone = 'brand',
  size = 40,
  surface,
  compact = false,
}: {
  tone?: 'brand' | 'white';
  size?: number;
  /** Colour behind the mark, for its highlight stroke. */
  surface?: string;
  /** Hide the wordmark below the `sm` breakpoint (tight bars at 360 px). */
  compact?: boolean;
}) {
  const white = tone === 'white';
  return (
    <span
      className={`flex items-center gap-2 font-display font-bold ${white ? 'text-white' : 'text-primary dark:text-white'}`}
      style={{ fontSize: Math.round(size * 0.6) }}
    >
      <BrandMark width={size} color={white ? '#FFFFFF' : undefined} background={surface} />
      <span className={compact ? 'hidden sm:inline' : undefined}>Dhulai</span>
    </span>
  );
}
