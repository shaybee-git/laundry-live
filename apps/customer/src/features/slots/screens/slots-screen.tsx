import { ApiError, useBasket, useSlots, useUpdateBasket } from '@dhulai/api-client';
import { Button, Card, Icon, Text, Toggle, useTheme, useToast } from '@dhulai/ui';
import { karachiDayKey, karachiParts } from '@dhulai/utils';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { goBack, Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';
import { useFormat } from '@/lib/format';
import { type SlotSelection, SlotPicker } from '../components/slot-picker';

const pad = (n: number) => String(n).padStart(2, '0');

/** Pickup & delivery (prototype `schedule`). Every choice is saved on the server basket. */
export function SlotsScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const slots = useSlots();
  const basket = useBasket();
  const update = useUpdateBasket();
  const [day, setDay] = useState<string | null>(null);

  // Which slot the basket's pickup window is.
  let selected: SlotSelection | null = null;
  const pickup = basket.data?.pickup;
  if (pickup && slots.data) {
    const key = karachiDayKey(new Date(pickup.start));
    const p = karachiParts(new Date(pickup.start));
    const slot = slots.data.days
      .find((d) => d.day === key)
      ?.slots.find((s) => s.start === `${pad(p.hour)}:${pad(p.minute)}`);
    if (slot) selected = { day: key, slotId: slot.id };
  }

  const choose = (selection: SlotSelection) =>
    update.mutate(
      { slot: selection },
      {
        onError: (e) =>
          toast.show(
            e instanceof ApiError && e.code === 'SLOT_FULL'
              ? t('slots.slotFull')
              : t('app.errorBody'),
          ),
      },
    );

  const data = basket.data;
  const confirmWhen = data?.pickup ? f.dayWindow(data.pickup) : '';

  return (
    <Screen
      title={t('slots.heading')}
      barTitle={t('slots.title')}
      footer={
        <ScreenFooter>
          <Button
            title={t('slots.confirm', { when: confirmWhen })}
            fullWidth
            disabled={!data?.pickup || update.isPending}
            onPress={goBack}
            testID="confirm-slot"
          />
        </ScreenFooter>
      }
    >
      <QueryState query={slots} rows={4}>
        {(calendar) => (
          <>
            <SlotPicker
              days={calendar.days}
              selected={selected}
              day={day ?? selected?.day ?? calendar.days[0]?.day ?? ''}
              onDayChange={setDay}
              onSelect={choose}
            />
            <Card style={styles.row}>
              <Tile
                icon="bolt"
                size={42}
                iconSize="s"
                background={colors['tint-2']}
                color={colors.sky}
              />
              <View style={styles.flex}>
                <Text weight={700}>{t('slots.express')}</Text>
                <Text variant="caption" tone="muted">
                  {t('slots.expressBody', { fee: f.money(calendar.expressFee) })}
                </Text>
              </View>
              <Toggle
                accessibilityLabel={t('slots.express')}
                value={data?.express ?? false}
                disabled={!data}
                onChange={(express) => update.mutate({ express })}
              />
            </Card>
            {data?.delivery ? (
              <View style={[styles.row, styles.delivery, { backgroundColor: colors['tint-1'] }]}>
                <Icon name="truck" color={colors.primary} />
                <View style={styles.flex}>
                  <Text weight={700}>
                    {t('slots.delivery', { when: f.dayMonth(data.delivery.start) })}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {t('slots.sameWindow')}
                  </Text>
                </View>
              </View>
            ) : null}
          </>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  delivery: { borderRadius: 24, padding: 16 },
});
