import { useAdminRider, useRiderDecision } from '@dhulai/api-client';
import type { AdminRiderDetail } from '@dhulai/contracts';
import {
  Avatar,
  Button,
  Card,
  CnicCard,
  StatusPill,
  Text,
  successHaptic,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ListCard } from '@/components/list-card';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { useFormat } from '@/lib/format';
import { DecisionSheet, type ReasonAction } from '../components/decision-sheet';
import { STATUS_TONE } from '../components/rider-status';

function Review({ rider }: { rider: AdminRiderDetail }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const decide = useRiderDecision();
  const [sheet, setSheet] = useState<ReasonAction | null>(null);
  const first = rider.name.split(' ')[0] ?? rider.name;
  const ok = colors['success-fg'];

  const act = (action: 'approve' | 'restore') =>
    decide.mutate(
      { riderId: rider.id, decision: { action } },
      {
        onSuccess: () => {
          successHaptic();
          toast.show(t(`admin.riders.toast.${action}`, { name: first }));
          router.back();
        },
        onError: () => toast.show(t('app.errorBody')),
      },
    );

  const stats = [
    [
      t('admin.review.face'),
      rider.faceMatchPercent !== null ? `${rider.faceMatchPercent}%` : '—',
      ok,
    ],
    [
      t('admin.review.cnicCheck'),
      t(`admin.review.check.${rider.cnicCheck}`),
      rider.cnicCheck === 'valid' ? ok : colors.ink,
    ],
    [
      t('admin.review.applied'),
      rider.submittedAt ? f.dayMonth(rider.submittedAt) : '—',
      colors.ink,
    ],
  ] as const;
  const rows = [
    [t('admin.review.vehicle'), rider.vehicle],
    [t('admin.review.zone'), rider.zone ?? '—'],
    [t('admin.review.payout'), rider.payoutLabel],
    [t('admin.review.background'), t(`admin.review.bg.${rider.backgroundCheck}`)],
  ] as const;

  return (
    <Screen
      title=""
      barTitle={t('admin.review.title')}
      footer={
        <ScreenFooter>
          {rider.status === 'pending' ? (
            <View style={styles.pair}>
              <Button
                title={t('admin.riders.decline')}
                variant="secondary"
                style={styles.flex}
                onPress={() => setSheet('decline')}
                testID="decline"
              />
              <Button
                title={t('admin.review.approve')}
                icon="check"
                style={styles.flex}
                loading={decide.isPending}
                onPress={() => act('approve')}
                testID="approve"
              />
            </View>
          ) : rider.status !== 'active' ? (
            <Button
              title={t('admin.riders.restore')}
              fullWidth
              loading={decide.isPending}
              onPress={() => act('restore')}
            />
          ) : null}
          {rider.status === 'pending' || rider.status === 'active' ? (
            <Button
              title={t('admin.review.ban')}
              icon="ban"
              variant="ghost"
              small
              style={styles.centre}
              onPress={() => setSheet('ban')}
              testID="ban"
            />
          ) : null}
        </ScreenFooter>
      }
    >
      <View style={styles.head}>
        <Avatar name={rider.name} size={84} />
        <View style={styles.flex}>
          <Text variant="heading" weight={700}>
            {rider.name}
          </Text>
          <Text variant="caption" tone="muted">
            {rider.phoneMasked} · {rider.zone ?? '—'}
          </Text>
          <View style={styles.pill}>
            <StatusPill
              tone={STATUS_TONE[rider.status]}
              label={t(`admin.riders.status.${rider.status}`)}
            />
          </View>
        </View>
      </View>
      <View style={styles.pair}>
        {stats.map(([label, value, tone]) => (
          <Card key={label} style={styles.stat}>
            <Text variant="caption" tone="muted">
              {label}
            </Text>
            <Text variant="label" weight={700} tone={tone}>
              {value}
            </Text>
          </Card>
        ))}
      </View>
      <Card style={styles.gap8}>
        <View style={styles.row}>
          <Text weight={700}>{t('admin.review.cnic')}</Text>
          <Text variant="caption" tone="muted">
            {rider.cnicMasked}
          </Text>
        </View>
        <View style={styles.pair}>
          <View style={styles.flex}>
            <CnicCard side="front" width={148} />
          </View>
          <View style={styles.flex}>
            <CnicCard side="back" width={148} />
          </View>
        </View>
        <Text variant="caption" tone="muted">
          {t('admin.review.photosLater')}
        </Text>
      </Card>
      <ListCard>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.line}>
            <Text variant="caption" tone="muted">
              {label}
            </Text>
            <Text variant="caption" weight={700}>
              {value}
            </Text>
          </View>
        ))}
      </ListCard>
      <DecisionSheet
        riderId={rider.id}
        name={first}
        action={sheet}
        onClose={() => setSheet(null)}
        onDone={() => router.back()}
      />
    </Screen>
  );
}

/** Review application (prototype `a-rider`): checks, CNIC and the decision. */
export function RiderReviewScreen({ riderId }: { riderId: string }) {
  const rider = useAdminRider(riderId);
  if (rider.data) return <Review rider={rider.data} />;
  return (
    <Screen title="">
      {rider.isError ? (
        <ErrorBlock onRetry={() => void rider.refetch()} />
      ) : (
        <LoadingBlocks rows={4} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pill: { alignSelf: 'flex-start', marginTop: 4 },
  pair: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, padding: 12, gap: 0 },
  gap8: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 50 },
  flex: { flex: 1 },
  centre: { alignSelf: 'center' },
});
