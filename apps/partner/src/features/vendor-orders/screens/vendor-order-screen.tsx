import { useAddBagPhoto, useAdvanceStage, useVendorOrder } from '@dhulai/api-client';
import type { VendorOrder } from '@dhulai/contracts';
import {
  Button,
  Card,
  Icon,
  PressableScale,
  Text,
  Timeline,
  type TimelineStep,
  successHaptic,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { formatKarachiTime } from '@dhulai/utils';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PhotoCapture } from '@/components/photo-capture';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { useFormat } from '@/lib/format';
import { IssueSheet } from '../components/issue-sheet';
import { STAGES, STAGE_ICON, nextStage } from '../components/stage';

function OrderBody({ order }: { order: VendorOrder }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const advance = useAdvanceStage();
  const addPhoto = useAddBagPhoto();
  const [camera, setCamera] = useState(false);
  const [issue, setIssue] = useState(false);
  const current = STAGES.indexOf(order.stage);
  const next = nextStage(order.stage);

  const steps: TimelineStep[] = STAGES.map((stage, i) => ({
    key: stage,
    title: t(`partner.stage.${stage}`),
    detail:
      i < current
        ? t('partner.vendor.stageDone')
        : i === current
          ? t('partner.vendor.stageCurrent')
          : '',
    icon: i <= current ? 'check' : STAGE_ICON[stage],
    state: i < current ? 'done' : i === current ? 'current' : 'upcoming',
  }));

  const move = () => {
    if (!next) return;
    advance.mutate(
      { orderId: order.id, to: next },
      {
        onSuccess: () => {
          if (next === 'ready') {
            successHaptic();
            toast.show(t('partner.vendor.riderNotified'));
          }
        },
        onError: () => toast.show(t('app.errorBody')),
      },
    );
  };

  return (
    <Screen
      title={t('partner.vendor.orderTitle', { number: order.number })}
      barTitle={order.number}
      footer={
        <ScreenFooter>
          {next === 'ready' ? (
            <Button
              title={t('partner.vendor.markDone')}
              icon="check"
              fullWidth
              loading={advance.isPending}
              onPress={move}
              testID="advance-stage"
            />
          ) : next ? (
            <Button
              title={t('partner.vendor.moveTo', { stage: t(`partner.stage.${next}`) })}
              fullWidth
              loading={advance.isPending}
              onPress={move}
              testID="advance-stage"
            />
          ) : (
            <Button
              title={t('partner.vendor.waiting')}
              icon="bike"
              variant="secondary"
              fullWidth
              disabled
            />
          )}
        </ScreenFooter>
      }
    >
      <Card style={styles.gap8}>
        <View style={styles.row}>
          <Text weight={700}>
            {order.customerName} · {f.pieces(order.pieces)}
          </Text>
          <Text variant="caption" tone="muted">
            {t('partner.vendor.due', { time: formatKarachiTime(new Date(order.due)) })}
          </Text>
        </View>
        <Text variant="caption" tone="muted">
          {order.itemsSummary}
        </Text>
        {order.careNotes ? (
          <View style={[styles.care, { backgroundColor: colors['warning-bg'] }]}>
            <Icon name="leaf" size="s" color={colors['warning-fg']} />
            <Text variant="caption" tone={colors['warning-fg']} style={styles.flex}>
              {t('partner.vendor.care', { notes: order.careNotes })}
            </Text>
          </View>
        ) : null}
      </Card>
      <Card>
        <Timeline steps={steps} accessibilityLabel={t('partner.vendor.stages')} />
      </Card>
      <View style={styles.tiles}>
        <PressableScale
          onPress={() => setCamera(true)}
          accessibilityRole="button"
          style={[styles.tile, { backgroundColor: colors.card }]}
        >
          <Icon name="camera" color={colors.ink} />
          <Text variant="caption" weight={700}>
            {order.bagPhotos > 0
              ? t('partner.vendor.photos', { count: order.bagPhotos })
              : t('partner.pickup.photo')}
          </Text>
        </PressableScale>
        <PressableScale
          onPress={() => setIssue(true)}
          accessibilityRole="button"
          style={[styles.tile, { backgroundColor: colors.card }]}
          testID="report-issue"
        >
          <Icon name="help" color={colors.ink} />
          <Text variant="caption" weight={700}>
            {t('partner.issue.title')}
          </Text>
        </PressableScale>
      </View>
      <PhotoCapture
        visible={camera}
        kind="bag_photo"
        title={t('partner.pickup.photo')}
        facing="back"
        frame="document"
        onClose={() => setCamera(false)}
        onCaptured={({ uploadId }) => {
          setCamera(false);
          addPhoto.mutate(
            { orderId: order.id, uploadId },
            {
              onSuccess: () => toast.show(t('partner.vendor.photoSaved', { number: order.number })),
              onError: () => toast.show(t('partner.capture.failed')),
            },
          );
        }}
      />
      <IssueSheet orderId={order.id} visible={issue} onClose={() => setIssue(false)} />
    </Screen>
  );
}

/** Process one order (prototype `v-order`): stage by stage, then "Mark done · notify rider". */
export function VendorOrderScreen({ orderId }: { orderId: string }) {
  const query = useVendorOrder(orderId);
  if (query.data) return <OrderBody order={query.data} />;
  return (
    <Screen title="">
      {query.isError ? (
        <ErrorBlock onRetry={() => void query.refetch()} />
      ) : (
        <LoadingBlocks rows={4} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap8: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  care: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  flex: { flex: 1 },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, alignItems: 'center', gap: 6, padding: 14, borderRadius: 24 },
});
