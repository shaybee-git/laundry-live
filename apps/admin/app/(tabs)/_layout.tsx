import { useAdminRiders } from '@dhulai/api-client';
import { type TabItem, TabBar } from '@dhulai/ui';
import { Redirect, Tabs } from 'expo-router';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';

type TabKey = 'index' | 'orders' | 'riders' | 'finance' | 'catalog';

/** Today, Orders, Riders, Finance and Catalog under the floating glass tab bar. */
export default function TabsLayout() {
  const t = useTranslations();
  const session = useSession();
  const applications = useAdminRiders('applications');
  if (!session.signedIn) return <Redirect href={ROUTES.signIn} />;

  const tabs: TabItem<TabKey>[] = [
    { key: 'index', label: t('admin.tabs.today'), icon: 'chart' },
    { key: 'orders', label: t('admin.tabs.orders'), icon: 'bag' },
    {
      key: 'riders',
      label: t('admin.tabs.riders'),
      icon: 'bike',
      badge: applications.data?.pendingCount || undefined,
    },
    { key: 'finance', label: t('admin.tabs.finance'), icon: 'wallet' },
    { key: 'catalog', label: t('admin.tabs.catalog'), icon: 'layers' },
  ];

  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar
          tabs={tabs}
          active={state.routes[state.index]?.name as TabKey}
          onChange={(name) => {
            const route = state.routes.find((r) => r.name === name);
            if (route) navigateToTab(route.key);
          }}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="riders" />
      <Tabs.Screen name="finance" />
      <Tabs.Screen name="catalog" />
    </Tabs>
  );
}
