import { useCancelOrder, useCatalog, useOrder } from '@dhulai/api-client';
import { BottomSheet, Button, Card, IconButton, Text, useTheme, useToast } from '@dhulai/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { OrderTimeline } from '../components/order-timeline';
import { shareReceipt } from '../components/receipt';
import { RescheduleSheet } from '../components/reschedule-sheet';

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <View style={styles.row}>
      <Text variant="caption" tone={tone ? 'muted' : undefined} style={styles.flex}>
        {label}
      </Text>
      <Text variant="caption" tone={tone} tabular>
        {value}
      </Text>
    </View>
  );
}

/** Order detail (prototype `order`): timeline, bill, reschedule, help, report and cancel. */
export function OrderDetailScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const catalog = useCatalog();
  const cancel = useCancelOrder();
  const [cancelling, setCancelling] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const o = order.data;
  const serviceName = (key: string) =>
    catalog.data?.services.find((s) => s.key === key)?.name ?? key;

  const share = () =>
    o &&
    void shareReceipt(o, catalog.data, {
      title: t('orderDetail.receiptTitle'),
      line: (count, item, service) => t('orderDetail.line', { count, item, service }),
      deliveryFee: t('orderDetail.deliveryFee'),
      express: t('basketScreen.express'),
      promo: (code) => t('basketScreen.promo', { code }),
      credit: t('basketScreen.credit'),
      total: o.payment.paid ? t('orderDetail.paid') : t('orderDetail.due'),
    }).catch(() => toast.show(t('app.errorBody')));

  return (
    <Screen
      title={o ? t('orderDetail.title', { order: o.number }) : ''}
      barTitle={o?.number ?? ''}
      trailing={
        o ? (
          <IconButton icon="copy" accessibilityLabel={t('orderDetail.receipt')} onPress={share} />
        ) : undefined
      }
    >
      <QueryState query={order} rows={4}>
        {(data) => (
          <>
            {data.status === 'OUT_FOR_DELIVERY' ? (
              <Button
                title={t('orderDetail.track')}
                icon="pin"
                fullWidth
                onPress={() => router.push(ROUTES.track(data.id))}
              />
            ) : null}
            <OrderTimeline order={data} />
            <Card style={styles.bill}>
              {data.lines.map((l, i) => (
                <Row
                  key={`${l.name}-${l.service}-${i}`}
                  label={t('orderDetail.line', {
                    count: l.quantity,
                    item: l.name,
                    service: serviceName(l.service),
                  })}
                  value={f.money(l.lineTotal)}
                />
              ))}
              <View style={[styles.hr, { backgroundColor: colors.rim }]} />
              {data.bill.deliveryFee ? (
                <Row
                  label={t('orderDetail.deliveryFee')}
                  value={f.money(data.bill.deliveryFee)}
                  tone={colors.ink}
                />
              ) : null}
              {data.bill.expressFee ? (
                <Row
                  label={t('basketScreen.express')}
                  value={f.money(data.bill.expressFee)}
                  tone={colors.ink}
                />
              ) : null}
              {data.bill.discount && data.bill.promoCode ? (
                <Row
                  label={t('basketScreen.promo', { code: data.bill.promoCode })}
                  value={`– ${f.money(data.bill.discount)}`}
                  tone={colors['success-fg']}
                />
              ) : null}
              {data.bill.credit ? (
                <Row
                  label={t('basketScreen.credit')}
                  value={`– ${f.money(data.bill.credit)}`}
                  tone={colors['success-fg']}
                />
              ) : null}
              <View style={styles.row}>
                <Text weight={700} style={[styles.flex, styles.f15]}>
                  {data.payment.paid ? t('orderDetail.paid') : t('orderDetail.due')}
                </Text>
                <Text variant="label" tabular>
                  {f.money(data.bill.total)}
                </Text>
              </View>
            </Card>
            <View style={styles.actions}>
              {data.canReschedule ? (
                <View style={styles.flex}>
                  <Button
                    title={t('orderDetail.reschedule')}
                    icon="cal"
                    variant="secondary"
                    small
                    fullWidth
                    onPress={() => setRescheduling(true)}
                  />
                </View>
              ) : null}
              <View style={styles.flex}>
                <Button
                  title={t('orderDetail.help')}
                  icon="help"
                  variant="secondary"
                  small
                  fullWidth
                  onPress={() => router.push(ROUTES.help)}
                />
              </View>
            </View>
            {data.status !== 'CANCELLED' ? (
              <Button
                title={t('orderDetail.report')}
                icon="shield"
                variant="secondary"
                fullWidth
                onPress={() => router.push(ROUTES.issue(data.id))}
              />
            ) : null}
            {data.canCancel ? (
              <Pressable
                onPress={() => setCancelling(true)}
                accessibilityRole="button"
                style={styles.cancel}
              >
                <Text variant="label" tone={colors['danger-fg']} style={styles.f15}>
                  {t('orderDetail.cancel')}
                </Text>
              </Pressable>
            ) : null}
            <RescheduleSheet
              orderId={data.id}
              visible={rescheduling}
              onClose={() => setRescheduling(false)}
            />
            <BottomSheet
              visible={cancelling}
              onClose={() => setCancelling(false)}
              title={t('orderDetail.cancelConfirm')}
            >
              <Text tone="muted">{t('orderDetail.cancelBody')}</Text>
              <Button
                title={t('orderDetail.cancelYes')}
                fullWidth
                loading={cancel.isPending}
                onPress={() =>
                  cancel.mutate(data.id, {
                    onSuccess: () => {
                      setCancelling(false);
                      toast.show(t('orderDetail.cancelled2'));
                    },
                  })
                }
              />
              <Button
                title={t('orderDetail.cancelNo')}
                variant="secondary"
                fullWidth
                onPress={() => setCancelling(false)}
              />
            </BottomSheet>
          </>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  bill: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hr: { height: 1 },
  actions: { flexDirection: 'row', gap: 8 },
  cancel: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
});
