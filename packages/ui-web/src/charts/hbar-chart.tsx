import { GradientBar } from './gradient-bar';

export interface HBarRow {
  label: string;
  /** 0–100, bar length. */
  percent: number;
  /** Value shown at the end of the label row, e.g. "Rs 1.4M". */
  value: string;
}

/** Horizontal bars with a label row above each (prototype `hbars`), e.g. top areas. */
export function HBarChart({ rows, playKey }: { rows: readonly HBarRow[]; playKey?: unknown }) {
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((row) => (
        <li key={row.label} className="flex flex-col gap-1">
          <span className="flex justify-between font-body text-caption text-ink">
            <span className="font-normal">{row.label}</span>
            <span className="font-bold tabular-nums">{row.value}</span>
          </span>
          <GradientBar percent={row.percent} playKey={playKey} />
        </li>
      ))}
    </ul>
  );
}
