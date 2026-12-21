import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PartnersScreen } from '@/features/marketing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('web.meta');
  return {
    title: t('partnersTitle'),
    description: t('description'),
    alternates: { canonical: '/partners' },
  };
}

export default function PartnersPage() {
  return <PartnersScreen />;
}
