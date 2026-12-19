'use client';

import { useTranslations } from 'next-intl';
import { AdminPage } from '../components/admin-page';
import { AdminUsersPanel } from '../components/admin-users-panel';
import { FeesForm } from '../components/fees-form';

/** Settings: fees and policies, then admin users (main admins only). */
export function SettingsScreen() {
  const t = useTranslations('admin.settings');
  const tw = useTranslations('web.admin');
  return (
    <AdminPage access="settings" title={tw('nav.settings')} subtitle={t('body')}>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <FeesForm />
        <AdminUsersPanel />
      </div>
    </AdminPage>
  );
}
