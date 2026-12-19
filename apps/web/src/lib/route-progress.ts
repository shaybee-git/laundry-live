export type Pt = readonly [number, number];

/** Point at `progress` (0–1) along a polyline, plus the part already travelled. */
export function along(points: readonly Pt[], progress: number): { at: Pt; travelled: Pt[] } {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    lengths.push(d);
    total += d;
  }
  let remaining = Math.max(0, Math.min(1, progress)) * total;
  const travelled: Pt[] = [points[0]!];
  for (let i = 0; i < lengths.length; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const d = lengths[i]!;
    if (remaining <= d || i === lengths.length - 1) {
      const k = d === 0 ? 0 : Math.min(1, remaining / d);
      const at: Pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      travelled.push(at);
      return { at, travelled };
    }
    remaining -= d;
    travelled.push(b);
  }
  return { at: points[points.length - 1]!, travelled };
}
