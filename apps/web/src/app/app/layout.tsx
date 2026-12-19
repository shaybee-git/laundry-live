import { ToastProvider } from '@dhulai/ui-web';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AppHeader } from '@/features/customer';
import { LoadingBlocks } from '@/features/customer/components/query-state';
import { CustomerDataProvider } from '@/providers/customer-data-provider';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('web.meta');
  return { title: t('appTitle') };
}

/** Customer web app: catalogue, basket, checkout, orders and account. */
export default function CustomerLayout({ children }: LayoutProps<'/app'>) {
  return (
    <CustomerDataProvider>
      <ToastProvider>
        {/* The bar reads the URL, which a dynamic route only knows at request time. */}
        <Suspense fallback={<div className="h-[68px]" />}>
          <AppHeader />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-24 md:px-8 md:pt-10">
          <Suspense fallback={<LoadingBlocks rows={4} />}>{children}</Suspense>
        </main>
      </ToastProvider>
    </CustomerDataProvider>
  );
}
