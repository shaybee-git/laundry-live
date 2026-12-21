import { cn } from '../lib/cn';

export type StatusTone = 'success' | 'warning' | 'info' | 'danger' | 'live';

export interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

const TONES: Record<StatusTone, string> = {
  success: 'bg-(--dh-c-pill-success-bg) text-(--dh-c-pill-success-fg)',
  warning: 'bg-(--dh-c-pill-warning-bg) text-(--dh-c-pill-warning-fg)',
  info: 'bg-(--dh-c-pill-info-bg) text-(--dh-c-pill-info-fg)',
  danger: 'bg-(--dh-c-pill-danger-bg) text-(--dh-c-pill-danger-fg)',
  live: 'bg-(--dh-c-pill-live-bg) text-(--dh-c-pill-live-fg)',
};

/** Order status with a coloured dot; the live dot blinks. Status colour always comes with a label. */
export function StatusPill({ label, tone }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-flex h-[26px] items-center gap-1.5 self-start rounded-pill px-2.5 font-body text-xs font-semibold whitespace-nowrap',
        TONES[tone],
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 rounded-full bg-current',
          tone === 'live' && 'motion-loop animate-dh-blink',
        )}
      />
      {label}
    </span>
  );
}
