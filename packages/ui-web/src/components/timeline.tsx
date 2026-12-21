import { type IconName } from '@dhulai/tokens';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';

export type TimelineState = 'done' | 'current' | 'upcoming';

export interface TimelineStep {
  key: string;
  title: string;
  /** Time or detail under the title. */
  detail?: string;
  icon: IconName;
  state: TimelineState;
}

const DOT: Record<TimelineState, string> = {
  done: 'bg-[#315CF5] text-white',
  current:
    'bg-warning-bg text-warning-fg shadow-[0_0_0_5px_rgba(243,230,204,0.5)] dark:shadow-[0_0_0_5px_rgba(245,158,11,0.12)]',
  upcoming: 'bg-soft text-muted',
};

/** Order progress (prototype `.tl`): 30 px dots joined by a line; done steps are blue, the current one amber. */
export function Timeline({
  steps,
  accessibilityLabel,
}: {
  steps: readonly TimelineStep[];
  accessibilityLabel: string;
}) {
  return (
    <ol aria-label={accessibilityLabel}>
      {steps.map((step, index) => (
        <li
          key={step.key}
          className="flex gap-3.5"
          aria-current={step.state === 'current' ? 'step' : undefined}
        >
          <div className="flex flex-col items-center">
            <span
              className={cn(
                'flex size-[30px] items-center justify-center rounded-full',
                DOT[step.state],
              )}
            >
              <Icon name={step.icon} size="s" />
            </span>
            {index === steps.length - 1 ? null : (
              <span
                className={cn(
                  'my-1 min-h-4 w-0.5 flex-1',
                  step.state === 'done' ? 'bg-[#315CF5]' : 'bg-rim',
                )}
              />
            )}
          </div>
          <div className="flex-1 pb-3.5">
            <p
              className={cn(
                'font-body text-body font-bold',
                step.state === 'upcoming' ? 'text-muted' : 'text-ink',
              )}
            >
              {step.title}
            </p>
            {step.detail ? (
              <p className="font-body text-caption font-normal text-muted">{step.detail}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
