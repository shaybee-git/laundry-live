import { useOrders } from '@dhulai/api-client';
import { EmptyState, SegmentedControl } from '@dhulai/ui';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { useSession } from '@/lib/session';
import { ActiveOrderCard } from '../components/active-order-card';
import { PastOrderCard } from '../components/past-order-card';

type Tab = 'active' | 'past';

/** Orders tab (prototype `orders`): Active and Past on a sliding segment. */
export function OrdersScreen() {
  const t = useTranslations();
  const session = useSession();
  const [tab, setTab] = useState<Tab>('active');
  const active = useOrders('active');
  const past = useOrders('past');
  const count = active.data?.items.length ?? 0;

  return (
    <Screen title={t('ordersScreen.title')} back={false}>
      {!session.signedIn ? (
        <SignInPrompt />
      ) : (
        <>
          <SegmentedControl<Tab>
            accessibilityLabel={t('ordersScreen.tabs')}
            value={tab}
            onChange={setTab}
            options={[
              {
                value: 'active',
                label: count ? t('ordersScreen.active', { count }) : t('ordersScreen.activeEmpty'),
              },
              { value: 'past', label: t('ordersScreen.past') },
            ]}
          />
          {tab === 'active' ? (
            <QueryState query={active}>
              {(list) =>
                list.items.length ? (
                  list.items.map((order) => <ActiveOrderCard key={order.id} order={order} />)
                ) : (
                  <EmptyState
                    title={t('ordersScreen.noActive')}
                    body={t('ordersScreen.noActiveBody')}
                  />
                )
              }
            </QueryState>
          ) : (
            <QueryState query={past}>
              {(list) =>
                list.items.length ? (
                  list.items.map((order) => <PastOrderCard key={order.id} order={order} />)
                ) : (
                  <EmptyState title={t('ordersScreen.noPast')} />
                )
              }
            </QueryState>
          )}
        </>
      )}
    </Screen>
  );
}
