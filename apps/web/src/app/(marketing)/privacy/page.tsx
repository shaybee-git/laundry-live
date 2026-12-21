import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalScreen } from '@/features/marketing';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('web.meta');
  return { title: t('privacyTitle'), alternates: { canonical: '/privacy' } };
}

export default function PrivacyPage() {
  return <LegalScreen page="privacy" />;
}
