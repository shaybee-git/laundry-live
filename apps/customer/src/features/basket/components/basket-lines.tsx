import { useRespondToQuote, useSetBasketItem, useSetLineQuantity } from '@dhulai/api-client';
import type { BasketLine, Catalog, ServiceKey } from '@dhulai/contracts';
import { Button, Card, Icon, QuantityStepper, StatusPill, Text, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { asIcon } from '@/lib/icons';

function Line({ line }: { line: BasketLine }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const setItem = useSetBasketItem();
  const setLine = useSetLineQuantity();
  const respond = useRespondToQuote();
  const quote = line.custom;
  const change = (quantity: number) =>
    line.itemId
      ? setItem.mutate({ itemId: line.itemId, service: line.service, quantity })
      : setLine.mutate({ lineId: line.id, quantity });

  return (
    <View style={styles.lineWrap}>
      <View style={styles.line}>
        <Text weight={600} style={styles.flex} numberOfLines={2}>
          {line.name}
        </Text>
        {quote?.status === 'QUOTE_PENDING' ? (
          <StatusPill label={t('basketScreen.quotePending')} tone="warning" />
        ) : line.lineTotal !== null ? (
          <Text variant="caption" tone="muted" tabular>
            {f.money(line.lineTotal)}
          </Text>
        ) : null}
        <QuantityStepper itemName={line.name} count={line.quantity} onChange={change} />
      </View>
      {quote?.status === 'QUOTED' && line.unitPrice !== null ? (
        <View style={[styles.quote, { backgroundColor: colors['info-bg'] }]}>
          <Text variant="caption" weight={600} tone={colors['info-fg']} style={styles.flex}>
            {t('basketScreen.quoteReady', { price: f.money(line.unitPrice) })}
          </Text>
          <Button
            title={t('basketScreen.declineQuote')}
            variant="ghost"
            small
            onPress={() => respond.mutate({ lineId: line.id, accept: false })}
          />
          <Button
            title={t('basketScreen.acceptQuote')}
            small
            loading={respond.isPending}
            onPress={() => respond.mutate({ lineId: line.id, accept: true })}
          />
        </View>
      ) : null}
    </View>
  );
}

/** Basket lines grouped by service, with inline steppers (prototype `basket`). */
export function BasketLines({
  lines,
  catalog,
}: {
  lines: BasketLine[];
  catalog: Catalog | undefined;
}) {
  const t = useTranslations();
  const { colors } = useTheme();
  const groups = new Map<ServiceKey, BasketLine[]>();
  for (const line of lines) groups.set(line.service, [...(groups.get(line.service) ?? []), line]);
  const first = lines[0]?.service ?? 'laundry';

  return (
    <Card style={styles.card}>
      {[...groups.entries()].map(([service, items], index) => {
        const info = catalog?.services.find((s) => s.key === service);
        return (
          <Fragment key={service}>
            {index > 0 ? <View style={[styles.hr, { backgroundColor: colors.rim }]} /> : null}
            <View style={styles.head}>
              <View style={styles.service}>
                <Icon name={asIcon(info?.icon ?? 'wash', 'wash')} size="s" color={colors.primary} />
                <Text weight={600} tone={colors.primary} style={styles.serviceName}>
                  {info?.name ?? service}
                </Text>
              </View>
              {index === 0 ? (
                <Pressable
                  onPress={() => router.push(ROUTES.service(first))}
                  accessibilityRole="button"
                  hitSlop={12}
                >
                  <Text variant="caption" weight={700} tone={colors.primary}>
                    {t('basketScreen.addItems')}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {items.map((line) => (
              <Line key={line.id} line={line} />
            ))}
          </Fragment>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: 10 },
  hr: { height: 1 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  service: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  serviceName: { fontSize: 14 },
  lineWrap: { gap: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 14,
    paddingLeft: 12,
    paddingRight: 4,
  },
});
