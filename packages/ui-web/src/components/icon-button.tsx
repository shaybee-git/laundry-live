import { type IconName } from '@dhulai/tokens';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';

export interface IconButtonProps {
  icon: IconName;
  /** Required: icon-only buttons need a spoken label. */
  accessibilityLabel: string;
  onPress?: () => void;
  /** No glass, just the icon (e.g. inside a coloured card). */
  flat?: boolean;
  /** Small red count in the corner. */
  badge?: number;
  color?: string;
  disabled?: boolean;
  className?: string;
  testID?: string;
}

/** 44 px round glass button with one icon. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  flat = false,
  badge,
  color,
  disabled = false,
  className,
  testID,
}: IconButtonProps) {
  return (
    <button
      type="button"
      data-testid={testID}
      aria-label={accessibilityLabel}
      onClick={onPress}
      disabled={disabled}
      className={cn(
        'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-transform duration-140 active:scale-[0.92] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        !flat && 'glass-control bg-(--dh-c-icon-button-fill) shadow-(--dh-c-icon-button-shadow)',
        className,
      )}
    >
      <Icon name={icon} color={color} />
      {badge ? (
        <span
          aria-hidden="true"
          className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--dh-c-badge) px-[5px] font-body text-[10px] font-bold text-white"
        >
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
    </button>
  );
}
