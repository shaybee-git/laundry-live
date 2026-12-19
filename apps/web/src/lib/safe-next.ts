/**
 * The `?next=` page to open after sign-in, only if it is a path on this site
 * under `base`. Anything else (other sites, `//host`, `/\host`) goes to `base`,
 * so the sign-in page can never be used as an open redirect.
 */
export function safeNext(next: string | null, base: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return base;
  if (next !== base && !next.startsWith(`${base}/`) && !next.startsWith(`${base}?`)) return base;
  return next;
}
