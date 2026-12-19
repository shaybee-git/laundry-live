import { BrandMark } from '@dhulai/ui-web';

/** Hanger mark and wordmark (prototype header, footer and sidebar). */
export function Logo({
  tone = 'brand',
  size = 40,
  surface,
}: {
  tone?: 'brand' | 'white';
  size?: number;
  /** Colour behind the mark, for its highlight stroke. */
  surface?: string;
}) {
  const white = tone === 'white';
  return (
    <span
      className={`flex items-center gap-2 font-display font-bold ${white ? 'text-white' : 'text-primary dark:text-white'}`}
      style={{ fontSize: Math.round(size * 0.6) }}
    >
      <BrandMark width={size} color={white ? '#FFFFFF' : undefined} background={surface} />
      Dhulai
    </span>
  );
}
