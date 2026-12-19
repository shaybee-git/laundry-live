import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ROUTES } from '@/constants/routes';

export default async function NotFound() {
  const t = await getTranslations('web.notFound');
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <Logo />
      <h1 className="m-0 font-display text-title text-ink">{t('title')}</h1>
      <p className="m-0 text-muted">{t('body')}</p>
      <Link
        href={ROUTES.home}
        className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-display font-semibold text-white"
      >
        {t('home')}
      </Link>
    </main>
  );
}
