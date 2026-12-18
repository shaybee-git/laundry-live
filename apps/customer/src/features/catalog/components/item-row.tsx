import type { CatalogItem, ServiceKey } from '@dhulai/contracts';
import { Card, QuantityStepper, Text } from '@dhulai/ui';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Tile } from '@/components/tile';
import { useFormat } from '@/lib/format';
import { asIcon } from '@/lib/icons';
import { type Measurable } from '@/lib/measure';

export interface ItemRowProps {
  item: CatalogItem;
  service: ServiceKey;
  count: number;
  tint: { background: string; color: string };
  onChange: (count: number) => void;
  /** First add: the row's stepper, so the dot can fly from it. */
  onFirstAdd: (from: Measurable | null) => void;
}

/** One catalog item with Add that morphs into a stepper (prototype `service` rows). */
export function ItemRow({ item, service, count, tint, onChange, onFirstAdd }: ItemRowProps) {
  const t = useTranslations();
  const f = useFormat();
  const stepper = useRef<Measurable>(null);
  const price = item.prices[service] ?? 0;
  return (
    <Card style={styles.row}>
      <Tile
        icon={asIcon(item.icon)}
        size={62}
        radius={18}
        iconSize="l"
        background={tint.background}
        color={tint.color}
      />
      <View style={styles.body}>
        <Text variant="label">{item.name}</Text>
        <Text variant="caption" tone="muted">
          {t('catalog.perPiece', { price: f.money(price) })}
        </Text>
      </View>
      <View ref={stepper} collapsable={false}>
        <QuantityStepper
          itemName={item.name}
          count={count}
          onChange={onChange}
          onAdd={() => onFirstAdd(stepper.current)}
          testID={`item-${item.id}`}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  body: { flex: 1, gap: 4 },
});
