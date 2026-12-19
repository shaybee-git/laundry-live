import { useAdminCatalog, useSetItemVisible } from '@dhulai/api-client';
import type { AdminCatalogItem } from '@dhulai/contracts';
import { ServiceKey } from '@dhulai/contracts';
import {
  Button,
  Card,
  IconButton,
  SegmentedControl,
  StatusPill,
  Text,
  Toggle,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { asIcon } from '@/lib/icons';
import { QuoteCard } from '../components/quote-card';

type Tab = 'items' | 'quotes';

function ItemRow({ item }: { item: AdminCatalogItem }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const visible = useSetItemVisible();
  const prices = ServiceKey.options.map((key) => {
    const price = item.prices[key];
    return price === undefined ? '—' : f.money(price);
  });
  return (
    <Card style={[styles.item, !item.visible && styles.hidden]}>
      <Tile
        icon={asIcon(item.icon)}
        size={44}
        radius={14}
        background={colors['tint-1']}
        color={colors.primary}
      />
      <View style={styles.flex}>
        <View style={styles.name}>
          <Text weight={700} numberOfLines={1}>
            {item.name}
          </Text>
          {item.isNew ? <StatusPill tone="live" label={t('admin.catalog.new')} /> : null}
        </View>
        <Text variant="caption" tone="muted">
          {prices.join(' · ')}
        </Text>
      </View>
      <Toggle
        value={item.visible}
        accessibilityLabel={t('admin.catalog.show', { name: item.name })}
        onChange={(next) =>
          visible.mutate(
            { itemId: item.id, visible: next },
            { onError: () => toast.show(t('app.errorBody')) },
          )
        }
        testID={`visible-${item.name}`}
      />
    </Card>
  );
}

/** Catalog and custom quotes (prototype `a-catalog`): changes go live in the customer app. */
export function CatalogScreen() {
  const t = useTranslations();
  const catalog = useAdminCatalog();
  const [tab, setTab] = useState<Tab>('items');
  const open = catalog.data?.quotes.filter((q) => q.quoted === null).length ?? 0;
  return (
    <Screen
      back={false}
      title={t('admin.tabs.catalog')}
      trailing={
        <IconButton
          icon="plus"
          accessibilityLabel={t('admin.catalog.add')}
          onPress={() => router.push(ROUTES.addItem)}
        />
      }
    >
      <SegmentedControl<Tab>
        accessibilityLabel={t('admin.tabs.catalog')}
        value={tab}
        onChange={setTab}
        options={[
          {
            value: 'items',
            label: t('admin.catalog.items', { count: catalog.data?.items.length ?? 0 }),
          },
          { value: 'quotes', label: t('admin.catalog.quotes', { count: open }) },
        ]}
      />
      <QueryState query={catalog} rows={5}>
        {({ items, quotes }) =>
          tab === 'items' ? (
            <>
              <Button
                title={t('admin.catalog.add')}
                icon="plus"
                fullWidth
                onPress={() => router.push(ROUTES.addItem)}
                testID="add-item"
              />
              {items.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
            </>
          ) : (
            quotes.map((quote) => <QuoteCard key={quote.id} quote={quote} />)
          )
        }
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  hidden: { opacity: 0.55 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  flex: { flex: 1 },
});
