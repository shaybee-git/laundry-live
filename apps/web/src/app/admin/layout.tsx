import { ToastProvider } from '@dhulai/ui-web';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminDataProvider } from '@/providers/admin-data-provider';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('web.meta');
  return {
    title: { default: t('adminTitle'), template: `%s · ${t('adminTitle')}` },
    robots: { index: false, follow: false },
  };
}

/** Admin web: never indexed, signed-in admins only (proxy.ts guards everything but sign-in). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminDataProvider>
      <ToastProvider>{children}</ToastProvider>
    </AdminDataProvider>
  );
}
