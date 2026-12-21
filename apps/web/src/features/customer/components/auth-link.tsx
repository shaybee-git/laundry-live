import Link from 'next/link';
import type { ReactNode } from 'react';

/** A text link styled like the ghost button (44 px tall), for moving between auth pages. */
export function AuthLink({
  href,
  children,
  testID,
}: {
  href: string;
  children: ReactNode;
  testID?: string;
}) {
  return (
    <Link
      href={href}
      data-testid={testID}
      className="inline-flex h-11 items-center px-2.5 font-display text-[15px] font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-[#C7D6FF]"
    >
      {children}
    </Link>
  );
}
