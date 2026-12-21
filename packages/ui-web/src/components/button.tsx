import { type IconName } from '@dhulai/tokens';
import { cva } from 'class-variance-authority';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  /** 40 px tall instead of 56. */
  small?: boolean;
  /** Shows a spinner and blocks presses; the width stays the same. */
  loading?: boolean;
  disabled?: boolean;
  /** Icon before the title. */
  icon?: IconName;
  /** Icon after the title (e.g. `chev` for "Book a pickup ›"). */
  trailingIcon?: IconName;
  fullWidth?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  testID?: string;
}

const button = cva(
  'relative inline-flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap font-display font-semibold transition-transform duration-140 ease-dh active:scale-[0.965] disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
  {
    variants: {
      variant: {
        primary:
          'bg-(image:--dh-c-primary-gradient) text-on-primary shadow-(--dh-c-primary-shadow)',
        secondary: 'glass-control bg-(--dh-c-control-fill) text-ink shadow-(--dh-c-control-shadow)',
        ghost: 'h-11 px-2.5 text-primary dark:text-[#C7D6FF]',
      },
      size: { regular: '', small: '' },
      fullWidth: { true: 'w-full', false: '' },
    },
    compoundVariants: [
      {
        variant: ['primary', 'secondary'],
        size: 'regular',
        class: 'h-14 rounded-[20px] px-[22px] text-base',
      },
      {
        variant: ['primary', 'secondary'],
        size: 'small',
        class: 'h-10 rounded-[14px] px-3.5 text-sm',
      },
    ],
  },
);

/** Primary (gradient with a passing sheen), secondary (glass) or ghost (text only). */
export function Button({
  title,
  onPress,
  variant = 'primary',
  small = false,
  loading = false,
  disabled = false,
  icon,
  trailingIcon,
  fullWidth = false,
  type = 'button',
  className,
  testID,
}: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <button
      type={type}
      data-testid={testID}
      onClick={onPress}
      disabled={inactive}
      aria-busy={loading || undefined}
      className={cn(
        button({ variant, size: small ? 'small' : 'regular', fullWidth }),
        disabled && !loading && 'opacity-50',
        className,
      )}
    >
      {variant === 'primary' && !inactive ? (
        <span
          aria-hidden="true"
          className="motion-loop pointer-events-none absolute inset-0 animate-dh-sheen bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.22)_50%,transparent_70%)]"
        />
      ) : null}
      {loading ? (
        <span
          role="status"
          aria-label={title}
          className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        <>
          {icon ? <Icon name={icon} size="s" /> : null}
          <span>{title}</span>
          {trailingIcon ? <Icon name={trailingIcon} size="s" /> : null}
        </>
      )}
    </button>
  );
}
