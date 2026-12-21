import { Redirect } from 'expo-router';
import { useTranslations } from 'use-intl';
import { PartnerTabs } from '@/components/partner-tabs';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';

/** Orders, Payouts and Profile (prototype laundry partner tabs). */
export default function VendorTabsLayout() {
  const t = useTranslations();
  const session = useSession();
  // Not '/': this group's index also resolves to '/', so redirecting there loops.
  if (!session.signedIn) return <Redirect href={ROUTES.signIn} />;
  if (session.role !== 'vendor') return <Redirect href={ROUTES.riderHome} />;
  return (
    <PartnerTabs
      tabs={[
        { key: 'index', label: t('partner.tabs.orders'), icon: 'store' },
        { key: 'payouts', label: t('partner.tabs.payouts'), icon: 'wallet' },
        { key: 'profile', label: t('partner.tabs.profile'), icon: 'user' },
      ]}
    />
  );
}
