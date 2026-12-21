import { type ReactNode } from 'react';

/** Glass card: translucent fill, 1 px rim, backdrop blur 24 / saturate 170%. */
export function TokenSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-rim bg-card p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_32px_rgba(23,37,84,0.09)] backdrop-blur-[24px] backdrop-saturate-[1.7] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_34px_rgba(0,0,0,0.35)]">
      <h2 className="font-display text-heading text-ink">{title}</h2>
      {children}
    </section>
  );
}
