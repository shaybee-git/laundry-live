import type { ReactNode } from 'react';

/** Page heading for the customer web app. */
export function PageTitle({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h1 className="m-0 font-display text-[30px] leading-tight font-bold tracking-[-0.02em] text-ink md:text-[38px]">
        {children}
      </h1>
      {trailing}
    </div>
  );
}
