import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ROUTES } from '@/constants/routes';

/** The year changes once a year; cache it rather than reading the clock per request. */
// eslint-disable-next-line @typescript-eslint/require-await -- 'use cache' functions must be async
async function copyrightYear(): Promise<number> {
  'use cache';
  return new Date().getFullYear();
}

/** Navy footer (prototype `w-land` footer). */
export async function SiteFooter() {
  const t = await getTranslations('web.footer');
  const year = await copyrightYear();
  const links = [
    { href: '/#services', label: t('services') },
    { href: '/#areas', label: t('areas') },
    { href: ROUTES.privacy, label: t('privacy') },
    { href: ROUTES.terms, label: t('terms') },
    { href: ROUTES.refunds, label: t('refunds') },
    { href: ROUTES.partners, label: t('partners') },
  ];
  return (
    <footer className="bg-[#172554] text-[#C7D6FF]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 md:flex-row md:items-center md:justify-between md:px-14">
        <Logo tone="white" size={36} surface="#172554" />
        <nav aria-label={t('services')} className="flex flex-wrap gap-x-5 gap-y-2 text-caption">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-8 text-caption opacity-70 md:px-14">
        {t('rights', { year })}
      </p>
    </footer>
  );
}
