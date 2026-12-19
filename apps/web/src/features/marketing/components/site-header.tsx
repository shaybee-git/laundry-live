'use client';

import { Button } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { ROUTES } from '@/constants/routes';

const LINKS = [
  { href: '/#services', key: 'services' },
  { href: '/#how', key: 'how' },
  { href: '/#club', key: 'club' },
  { href: ROUTES.partners, key: 'partners' },
] as const;

/** Sticky frosted header (prototype `wnav`). */
export function SiteHeader() {
  const t = useTranslations('web.nav');
  const router = useRouter();
  return (
    <header className="glass-bar sticky top-0 z-30 bg-white/78 dark:bg-[#0B1533]/78">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-4 md:gap-8 md:px-14">
        <Link href={ROUTES.home} aria-label={t('home')} className="shrink-0">
          <Logo />
        </Link>
        <nav
          aria-label={t('label')}
          className="hidden flex-1 gap-7 font-body text-[15px] font-medium text-muted lg:flex"
        >
          {LINKS.map((link) => (
            <Link key={link.key} href={link.href} className="hover:text-ink">
              {t(link.key)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle />
          <span className="hidden sm:block">
            <Button
              small
              variant="secondary"
              title={t('signIn')}
              onPress={() => router.push(ROUTES.signIn)}
            />
          </span>
          <Button small title={t('book')} onPress={() => router.push(ROUTES.app)} />
        </div>
      </div>
    </header>
  );
}
