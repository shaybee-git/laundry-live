import { useBasket, useCatalog, useSetBasketItem } from '@dhulai/api-client';
import { type ItemCategory, ServiceKey } from '@dhulai/contracts';
import {
  BasketDock,
  Chip,
  EmptyState,
  Icon,
  IconButton,
  SegmentedControl,
  Text,
  TextField,
  useFlyToBasket,
  useTheme,
} from '@dhulai/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { asIcon } from '@/lib/icons';
import { centreOf, type Measurable } from '@/lib/measure';
import { ItemRow } from '../components/item-row';

const CATEGORIES: readonly ItemCategory[] = ['men', 'women', 'household'];

/** Service and items (prototype `service`): pick pieces per service, the dock shows the basket. */
export function ServiceScreen() {
  const t = useTranslations();
  const f = useFormat();
  const fly = useFlyToBasket();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ service: string }>();
  const [service, setService] = useState<ServiceKey>(
    ServiceKey.safeParse(params.service).data ?? 'laundry',
  );
  const [category, setCategory] = useState<ItemCategory>('men');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const catalog = useCatalog();
  const basket = useBasket();
  const setItem = useSetBasketItem();
  const dockTarget = useRef<Measurable>(null);

  const tints = [
    { background: colors['tint-1'], color: colors.primary },
    { background: colors['tint-2'], color: colors.sky },
    { background: colors['tint-3'], color: colors.indigo },
    { background: colors.soft, color: colors.ink },
  ];

  const countOf = (itemId: string) =>
    basket.data?.lines.find((l) => l.itemId === itemId && l.service === service)?.quantity ?? 0;

  const info = catalog.data?.services.find((s) => s.key === service);
  const items = useMemo(() => {
    const all = catalog.data?.items.filter((i) => (i.prices[service] ?? 0) > 0) ?? [];
    const q = query.trim().toLowerCase();
    return q
      ? all.filter((i) => i.name.toLowerCase().includes(q))
      : all.filter((i) => i.category === category);
  }, [catalog.data, service, category, query]);

  const flyFrom = async (from: Measurable | null) => {
    const [a, b] = await Promise.all([centreOf(from), centreOf(dockTarget.current)]);
    if (a && b) fly(a, b);
  };

  const totals = basket.data?.totals;
  const title = info?.title ?? '';

  return (
    <View style={styles.root}>
      <Screen
        title={title}
        trailing={
          <IconButton
            icon={searching ? 'x' : 'search'}
            accessibilityLabel={t('catalog.search')}
            onPress={() => {
              setSearching((s) => !s);
              setQuery('');
            }}
          />
        }
        bottomInset={150}
      >
        <QueryState query={catalog} rows={5}>
          {(data) => (
            <>
              {info ? (
                <View style={styles.meta}>
                  <Icon name="clock" size="s" color={colors.muted} />
                  <Text variant="caption" tone="muted">
                    {t('catalog.backIn', { hours: info.turnaroundHours })}
                  </Text>
                  <Text variant="caption" tone="muted">
                    ·
                  </Text>
                  <Icon name="truck" size="s" color={colors.muted} />
                  <Text variant="caption" tone="muted">
                    {t('catalog.freePickupOver', { amount: f.money(data.freeDeliveryFrom) })}
                  </Text>
                </View>
              ) : null}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.chipsScroll}
                contentContainerStyle={styles.chips}
                accessibilityRole="tablist"
                accessibilityLabel={t('catalog.services')}
              >
                {data.services.map((s) => (
                  <Chip
                    key={s.key}
                    label={s.name}
                    icon={asIcon(s.icon, 'wash')}
                    selected={s.key === service}
                    onPress={() => setService(s.key)}
                  />
                ))}
              </ScrollView>
              {searching ? (
                <TextField
                  label={t('catalog.search')}
                  icon="search"
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('catalog.searchPlaceholder', { service: info?.name ?? '' })}
                  autoFocus
                  returnKeyType="search"
                />
              ) : (
                <SegmentedControl<ItemCategory>
                  accessibilityLabel={t('catalog.category')}
                  value={category}
                  onChange={setCategory}
                  options={CATEGORIES.map((c) => ({ value: c, label: t(`catalog.${c}`) }))}
                />
              )}
              {items.length === 0 ? <EmptyState title={t('catalog.noResults')} /> : null}
              {items.map((item, i) => (
                <ItemRow
                  key={`${service}:${item.id}`}
                  item={item}
                  service={service}
                  count={countOf(item.id)}
                  tint={tints[i % tints.length] ?? tints[0]!}
                  onChange={(quantity) => setItem.mutate({ itemId: item.id, service, quantity })}
                  onFirstAdd={(from) => void flyFrom(from)}
                />
              ))}
              <PressableCard
                onPress={() => router.push(ROUTES.customPiece)}
                accessibilityLabel={`${t('catalog.customTitle')}. ${t('catalog.customBody')}`}
                style={[styles.custom, { borderColor: 'rgba(49,92,245,0.4)' }]}
              >
                <Tile
                  icon="sparkle"
                  size={62}
                  radius={18}
                  iconSize="l"
                  background={colors['tint-1']}
                  color={colors.primary}
                />
                <View style={styles.flex}>
                  <Text variant="label">{t('catalog.customTitle')}</Text>
                  <Text variant="caption" tone="muted">
                    {t('catalog.customBody')}
                  </Text>
                </View>
                <Icon name="chev" size="s" />
              </PressableCard>
            </>
          )}
        </QueryState>
      </Screen>
      {totals && totals.pieces > 0 ? (
        <BasketDock
          count={totals.pieces}
          total={f.money(totals.subtotal)}
          targetRef={dockTarget}
          onPress={() => router.push(ROUTES.basket)}
          testID="basket-dock"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: -8 },
  chipsScroll: { marginHorizontal: -20, flexGrow: 0 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 20 },
  custom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
});
