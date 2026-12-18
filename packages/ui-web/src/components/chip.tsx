import { type IconName } from '@dhulai/tokens';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  testID?: string;
}

/** Filter chip: glass when off, blue gradient when on. */
export function Chip({ label, selected = false, onPress, icon, testID }: ChipProps) {
  return (
    <button
      type="button"
      data-testid={testID}
      aria-pressed={selected}
      onClick={onPress}
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-2 rounded-pill px-4 font-display text-sm font-semibold whitespace-nowrap transition-[transform,background,color] duration-250 active:scale-[0.965] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        selected
          ? 'bg-(image:--dh-c-primary-gradient) text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_16px_rgba(49,92,245,0.3)]'
          : 'glass-control bg-(--dh-c-chip-fill) text-ink shadow-(--dh-c-chip-shadow)',
      )}
    >
      {icon ? <Icon name={icon} size="s" /> : null}
      {label}
    </button>
  );
}
