'use client';

import { Button } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { ROUTES } from '@/constants/routes';

const LINKS = [
  { href: '/#services', key: 'services', section: 'services' },
  { href: '/#how', key: 'how', section: 'how' },
  { href: '/#club', key: 'club', section: 'club' },
  { href: ROUTES.partners, key: 'partners', section: null },
] as const;
type Active = (typeof LINKS)[number]['key'] | null;

/** Which link to highlight: the partners page, or the home section in view. */
function useActive(): Active {
  const onPartners = usePathname() === ROUTES.partners;
  const [active, setActive] = useState<Active>(null);
  useEffect(() => {
    if (onPartners) return;
    const sections = LINKS.flatMap((l) => {
      const el = l.section ? document.getElementById(l.section) : null;
      return el ? [{ key: l.key, el }] : [];
    });
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (seen) setActive(sections.find((s) => s.el === seen.target)?.key ?? null);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((s) => observer.observe(s.el));
    return () => observer.disconnect();
  }, [onPartners]);
  return onPartners ? 'partners' : active;
}

/** Floating frosted header: tightens on scroll, a menu panel on narrow screens. */
export function SiteHeader() {
  const t = useTranslations('web.nav');
  const router = useRouter();
  const active = useActive();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <header className="sticky top-0 z-30 px-3 pt-3 md:px-6">
      <div
        className={`relative mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-rim bg-white/72 pr-1.5 pl-3 sm:gap-3 sm:pr-2 sm:pl-5 backdrop-blur-xl backdrop-saturate-150 transition-[padding,box-shadow,background-color] duration-300 dark:bg-[#111A33]/72 ${
          scrolled
            ? 'py-1.5 shadow-[0_12px_36px_rgba(14,26,61,0.16)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
            : 'py-2.5 shadow-[0_4px_18px_rgba(14,26,61,0.06)]'
        }`}
      >
        <Link href={ROUTES.home} aria-label={t('home')} className="shrink-0">
          <Logo compact />
        </Link>

        <nav aria-label={t('label')} className="mx-auto hidden lg:block">
          <ul className="m-0 flex list-none items-center gap-1 rounded-full bg-soft/70 p-1 dark:bg-white/5">
            {LINKS.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  aria-current={
                    active === link.key ? (link.section ? 'location' : 'page') : undefined
                  }
                  className="flex min-h-10 items-center rounded-full px-4 font-body text-[14px] font-medium text-muted transition-colors hover:bg-card hover:text-ink aria-[current]:bg-card aria-[current]:text-ink aria-[current]:shadow-[0_1px_6px_rgba(14,26,61,0.1)] dark:hover:bg-white/10 dark:aria-[current]:bg-white/12"
                >
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <ThemeToggle />
          <Link
            href={ROUTES.signIn}
            className="hidden min-h-11 items-center rounded-full px-4 font-body text-[14px] font-semibold text-ink transition-colors hover:bg-soft sm:flex dark:hover:bg-white/10"
          >
            {t('signIn')}
          </Link>
          <Button small title={t('book')} onPress={() => go(ROUTES.app)} />
          <button
            type="button"
            aria-label={t('menu')}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
            className="group flex size-11 flex-col items-center justify-center gap-1.5 rounded-full text-ink hover:bg-soft lg:hidden dark:hover:bg-white/10"
          >
            <span className="h-0.5 w-5 rounded-full bg-current transition-transform duration-200 group-aria-expanded:translate-y-1 group-aria-expanded:rotate-45" />
            <span className="h-0.5 w-5 rounded-full bg-current transition-transform duration-200 group-aria-expanded:-translate-y-1 group-aria-expanded:-rotate-45" />
          </button>
        </div>

        {open ? (
          <div
            id="site-menu"
            className="absolute inset-x-0 top-[calc(100%+8px)] rounded-[28px] border border-rim bg-field p-3 shadow-[0_20px_50px_rgba(14,26,61,0.2)] lg:hidden"
          >
            <ul className="m-0 flex list-none flex-col p-0">
              {LINKS.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={
                      active === link.key ? (link.section ? 'location' : 'page') : undefined
                    }
                    className="flex min-h-12 items-center rounded-2xl px-4 font-body text-[16px] font-medium text-ink hover:bg-soft aria-[current]:text-primary dark:hover:bg-white/10"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
              <li className="sm:hidden">
                <Link
                  href={ROUTES.signIn}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-2xl px-4 font-body text-[16px] font-semibold text-primary hover:bg-soft dark:hover:bg-white/10"
                >
                  {t('signIn')}
                </Link>
              </li>
            </ul>
          </div>
        ) : null}
      </div>
    </header>
  );
}
