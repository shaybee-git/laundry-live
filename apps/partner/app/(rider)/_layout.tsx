import { Redirect } from 'expo-router';
import { useTranslations } from 'use-intl';
import { PartnerTabs } from '@/components/partner-tabs';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';

/** Tasks, Route, Earnings and Profile (prototype rider tabs). */
export default function RiderTabsLayout() {
  const t = useTranslations();
  const session = useSession();
  // Not '/': this group's index also resolves to '/', so redirecting there loops.
  if (!session.signedIn) return <Redirect href={ROUTES.signIn} />;
  if (session.role !== 'rider') return <Redirect href={ROUTES.vendorHome} />;
  return (
    <PartnerTabs
      tabs={[
        { key: 'index', label: t('partner.tabs.tasks'), icon: 'box' },
        { key: 'route', label: t('partner.tabs.route'), icon: 'nav' },
        { key: 'earnings', label: t('partner.tabs.earnings'), icon: 'wallet' },
        { key: 'profile', label: t('partner.tabs.profile'), icon: 'user' },
      ]}
    />
  );
}
