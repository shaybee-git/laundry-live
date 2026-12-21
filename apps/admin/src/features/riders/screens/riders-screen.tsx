import { useAdminRiders, useRiderDecision } from '@dhulai/api-client';
import type { AdminRiderRow, AdminRiderTab } from '@dhulai/contracts';
import {
  Avatar,
  Button,
  Card,
  SegmentedControl,
  StatusPill,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { HeaderActions } from '@/components/header-actions';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { DecisionSheet, type ReasonAction } from '../components/decision-sheet';
import { STATUS_TONE } from '../components/rider-status';

function RiderCard({
  rider,
  onReason,
}: {
  rider: AdminRiderRow;
  onReason: (action: ReasonAction) => void;
}) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const decide = useRiderDecision();
  const first = rider.name.split(' ')[0] ?? rider.name;
  const detail =
    rider.status === 'pending'
      ? t('admin.riders.applied', {
          when: rider.submittedAt ? f.dayMonth(rider.submittedAt) : '—',
          zone: rider.zone ?? '',
        })
      : rider.status === 'active'
        ? t('admin.riders.activeDetail', {
            rating: rider.rating?.toFixed(1) ?? '—',
            trips: rider.trips,
            cash: f.money(rider.cashHeld),
          })
        : (rider.reason ?? t('admin.riders.status.declined'));

  const restore = () =>
    decide.mutate(
      { riderId: rider.id, decision: { action: 'restore' } },
      {
        onSuccess: () => toast.show(t('admin.riders.toast.restore', { name: first })),
        onError: () => toast.show(t('app.errorBody')),
      },
    );

  return (
    <Card style={styles.card} testID={`rider-${rider.name}`}>
      <View style={styles.row}>
        <Avatar name={rider.name} size={52} />
        <View style={styles.flex}>
          <Text weight={700}>{rider.name}</Text>
          <Text variant="caption" tone="muted" numberOfLines={2}>
            {detail}
          </Text>
        </View>
        <StatusPill
          tone={STATUS_TONE[rider.status]}
          label={t(`admin.riders.status.${rider.status}`)}
        />
      </View>
      <View style={styles.actions}>
        {rider.status === 'pending' ? (
          <>
            <Button
              title={t('admin.riders.decline')}
              variant="secondary"
              small
              style={styles.flex}
              onPress={() => onReason('decline')}
            />
            <Button
              title={t('admin.riders.review')}
              small
              style={styles.flex}
              onPress={() => router.push(ROUTES.rider(rider.id))}
              testID={`review-${rider.name}`}
            />
          </>
        ) : rider.status === 'active' ? (
          <>
            <Button
              title={t('admin.riders.details')}
              icon="id"
              variant="secondary"
              small
              style={styles.flex}
              onPress={() => router.push(ROUTES.rider(rider.id))}
            />
            <Button
              title={t('admin.riders.ban')}
              icon="ban"
              variant="secondary"
              small
              style={styles.flex}
              onPress={() => onReason('ban')}
              testID={`ban-${rider.name}`}
            />
          </>
        ) : (
          <Button
            title={t('admin.riders.restore')}
            variant="secondary"
            small
            style={styles.flex}
            loading={decide.isPending}
            onPress={restore}
          />
        )}
      </View>
    </Card>
  );
}

/** Riders and approvals (prototype `a-riders`): applications, active riders, banned. */
export function RidersScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const [tab, setTab] = useState<AdminRiderTab>('applications');
  const riders = useAdminRiders(tab);
  const [target, setTarget] = useState<{ rider: AdminRiderRow; action: ReasonAction } | null>(null);

  return (
    <Screen back={false} title={t('admin.tabs.riders')} trailing={<HeaderActions />}>
      <SegmentedControl<AdminRiderTab>
        accessibilityLabel={t('admin.tabs.riders')}
        value={tab}
        onChange={setTab}
        options={[
          {
            value: 'applications',
            label: t('admin.riders.tab.applications', { count: riders.data?.pendingCount ?? 0 }),
          },
          { value: 'active', label: t('admin.riders.tab.active') },
          { value: 'banned', label: t('admin.riders.tab.banned') },
        ]}
      />
      <QueryState query={riders} rows={3}>
        {({ items }) =>
          items.length ? (
            items.map((rider) => (
              <RiderCard
                key={rider.id}
                rider={rider}
                onReason={(action) => setTarget({ rider, action })}
              />
            ))
          ) : (
            <Card style={styles.empty}>
              <Tile icon="check" size={52} background={colors['tint-1']} color={colors.primary} />
              <Text variant="label" weight={700}>
                {t(`admin.riders.empty.${tab}`)}
              </Text>
            </Card>
          )
        }
      </QueryState>
      <DecisionSheet
        riderId={target?.rider.id ?? ''}
        name={target?.rider.name.split(' ')[0] ?? ''}
        action={target?.action ?? null}
        onClose={() => setTarget(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  empty: { alignItems: 'center', padding: 28, gap: 6 },
});
