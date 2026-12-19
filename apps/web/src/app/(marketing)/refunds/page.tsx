import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalScreen } from '@/features/marketing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('web.meta');
  return { title: t('refundsTitle'), alternates: { canonical: '/refunds' } };
}

export default function RefundsPage() {
  return <LegalScreen page="refunds" />;
}
