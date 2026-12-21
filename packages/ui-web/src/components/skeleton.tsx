export interface SkeletonProps {
  /** Any CSS width; 100 % by default. */
  width?: number | string;
  height?: number;
  radius?: number;
}

/** Loading placeholder with a soft shine that sweeps across (stops under Reduce Motion). */
export function Skeleton({ width = '100%', height = 16, radius = 10 }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className="relative block overflow-hidden bg-(--dh-c-skeleton)"
      style={{ width, height, borderRadius: radius }}
    >
      <span className="motion-loop absolute inset-0 animate-dh-shimmer bg-[linear-gradient(90deg,transparent,var(--dh-c-skeleton-shine),transparent)]" />
    </span>
  );
}
