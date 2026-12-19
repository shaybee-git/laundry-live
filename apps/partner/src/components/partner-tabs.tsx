import type { IconName } from '@dhulai/tokens';
import { type TabItem, TabBar } from '@dhulai/ui';
import { Tabs } from 'expo-router';

export interface PartnerTab<K extends string> {
  key: K;
  label: string;
  icon: IconName;
}

/** Expo Router tabs under the floating glass tab bar, shared by riders and laundry partners. */
export function PartnerTabs<K extends string>({ tabs }: { tabs: readonly PartnerTab<K>[] }) {
  const items: TabItem<K>[] = tabs.map((tab) => ({ ...tab }));
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar
          tabs={items}
          active={state.routes[state.index]?.name as K}
          onChange={(name) => {
            const route = state.routes.find((r) => r.name === name);
            if (route) navigateToTab(route.key);
          }}
        />
      )}
    >
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.key} name={tab.key} />
      ))}
    </Tabs>
  );
}
