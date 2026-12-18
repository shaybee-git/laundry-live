import { type ReactNode } from 'react';
import { cn } from '../lib/cn';

/** One kit section: heading, one line of context, then the samples. */
export function KitSection({
  title,
  lead,
  children,
  className,
}: {
  title?: string;
  lead?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('flex flex-col gap-1.5 py-4', className)}>
      {title ? <h2 className="font-display text-heading text-ink">{title}</h2> : null}
      {lead ? <p className="font-body text-body text-muted">{lead}</p> : null}
      <div className="mt-2.5 flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** Wrapping row of kit samples. */
export function KitRow({ children, gap = 10 }: { children: ReactNode; gap?: number }) {
  return (
    <div className="flex flex-wrap items-center" style={{ gap }}>
      {children}
    </div>
  );
}
