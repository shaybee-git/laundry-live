'use client';

import { useBasket } from '@dhulai/api-client';
import type { IconName } from '@dhulai/tokens';
import { Button, Icon } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { ROUTES } from '@/constants/routes';
import { useSessionId } from '@/lib/session';

const LINKS: readonly { href: string; key: 'book' | 'orders' | 'account'; icon: IconName }[] = [
  { href: ROUTES.app, key: 'book', icon: 'home' },
  { href: ROUTES.orders, key: 'orders', icon: 'bag' },
  { href: ROUTES.account, key: 'account', icon: 'user' },
];

/** Customer web app bar: pages, basket count, theme and sign in. */
export function AppHeader() {
  const t = useTranslations('web.shop');
  const tNav = useTranslations('web.nav');
  const router = useRouter();
  const path = usePathname();
  const signedIn = useSessionId('customer') !== null;
  const pieces = useBasket().data?.totals.pieces ?? 0;
  const active = (href: string) => (href === ROUTES.app ? path === href : path.startsWith(href));

  return (
    <header className="glass-bar sticky top-0 z-30 bg-white/78 dark:bg-[#0B1533]/78">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-3 md:gap-6 md:px-8">
        <Link href={ROUTES.home} aria-label={tNav('home')} className="shrink-0">
          <Logo size={34} compact />
        </Link>
        <nav aria-label={t('nav')} className="flex flex-1 justify-center gap-1 md:justify-start">
          {LINKS.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              aria-label={t(link.key)}
              aria-current={active(link.href) ? 'page' : undefined}
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-[15px] font-semibold text-muted hover:text-ink aria-[current=page]:bg-tint-1 aria-[current=page]:text-primary"
            >
              <Icon name={link.icon} size="s" />
              <span className="hidden sm:inline">{t(link.key)}</span>
            </Link>
          ))}
        </nav>
        <Link
          href={ROUTES.basket}
          aria-label={`${t('basket')}, ${pieces}`}
          className="glass-control relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-(--dh-c-icon-button-fill) text-ink shadow-(--dh-c-icon-button-shadow)"
        >
          <Icon name="bag" />
          {pieces > 0 ? (
            <span
              aria-hidden="true"
              className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-[5px] text-[10px] font-bold text-white"
            >
              {pieces > 99 ? '99+' : pieces}
            </span>
          ) : null}
        </Link>
        <ThemeToggle />
        {signedIn ? null : (
          <span className="hidden sm:block">
            <Button small title={tNav('signIn')} onPress={() => router.push(ROUTES.signIn)} />
          </span>
        )}
      </div>
    </header>
  );
}
