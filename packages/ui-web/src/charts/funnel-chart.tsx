import { GradientBar } from './gradient-bar';

export interface FunnelStep {
  label: string;
  /** 0–100, share of the first step. */
  percent: number;
  /** Count shown after the bar, e.g. "1,284". */
  value: string;
}

/** Conversion funnel (prototype admin insights): label, 26 px bar, count. */
export function FunnelChart({
  steps,
  playKey,
}: {
  steps: readonly FunnelStep[];
  playKey?: unknown;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {steps.map((step) => (
        <li key={step.label} className="flex items-center gap-2 font-body text-caption text-ink">
          <span className="w-[110px] truncate font-normal">{step.label}</span>
          <span className="flex-1">
            <GradientBar percent={step.percent} height={26} radius={9} playKey={playKey} />
          </span>
          <span className="w-[52px] text-end font-bold tabular-nums">{step.value}</span>
        </li>
      ))}
    </ul>
  );
}
