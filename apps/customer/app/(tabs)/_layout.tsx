import { useOrders } from '@dhulai/api-client';
import { type TabItem, TabBar } from '@dhulai/ui';
import { Redirect, Tabs } from 'expo-router';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';

type TabKey = 'index' | 'orders' | 'club' | 'account';

/** Home, Orders, Club and Account under the floating glass tab bar. */
export default function TabsLayout() {
  const t = useTranslations();
  const session = useSession();
  const active = useOrders('active');
  if (!session.onboarded) return <Redirect href={ROUTES.onboarding} />;

  const tabs: TabItem<TabKey>[] = [
    { key: 'index', label: t('tabs.home'), icon: 'home' },
    {
      key: 'orders',
      label: t('tabs.orders'),
      icon: 'bag',
      badge: active.data?.items.length || undefined,
    },
    { key: 'club', label: t('tabs.club'), icon: 'crown' },
    { key: 'account', label: t('tabs.account'), icon: 'user' },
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
      <Tabs.Screen name="club" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
