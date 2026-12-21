import { usePartnerMe, useRiderTasks, useSetShift } from '@dhulai/api-client';
import type { RiderTask } from '@dhulai/contracts';
import { Card, CountUp, EmptyState, Icon, PressableScale, Text, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { RIDER_COLORS } from '@/constants/colors';
import { useFormat } from '@/lib/format';
import { NextTaskCard } from '../components/next-task-card';
import { TASK_ICON, taskRoute } from '../utils/task-copy';

/** Online pill in the header: glows periwinkle on shift (prototype `r-home`). */
function OnlineSwitch({
  online,
  busy,
  onToggle,
}: {
  online: boolean;
  busy: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations();
  return (
    <PressableScale
      onPress={onToggle}
      disabled={busy}
      accessibilityRole="switch"
      accessibilityState={{ checked: online, busy }}
      accessibilityLabel={t('partner.tasks.shift')}
      testID="online-switch"
    >
      <View
        style={[
          styles.switch,
          online
            ? {
                backgroundColor: RIDER_COLORS.periwinkle,
                boxShadow: '0 0 24px rgba(157,184,255,0.5)',
              }
            : { backgroundColor: 'rgba(127,140,170,0.22)' },
        ]}
      >
        <Text weight={700} tone={online ? RIDER_COLORS.navy : undefined}>
          {t(online ? 'partner.tasks.online' : 'partner.tasks.offline')}
        </Text>
        <View style={styles.knob}>
          <Icon name="power" size="s" color={RIDER_COLORS.periwinkle} />
        </View>
      </View>
    </PressableScale>
  );
}

function QueueRow({ task }: { task: RiderTask }) {
  const t = useTranslations();
  const f = useFormat();
  const detail =
    task.cashToCollect > 0
      ? t('partner.tasks.cash', { amount: f.money(task.cashToCollect) })
      : t(`partner.pay.${task.payment}`);
  const title = t('partner.tasks.queueTitle', {
    kind: t(`partner.kind.${task.kind}`),
    number: task.orderNumber,
  });
  return (
    <PressableCard
      onPress={() => router.push(taskRoute(task))}
      style={styles.queueRow}
      accessibilityLabel={title}
    >
      <Tile
        icon={TASK_ICON[task.kind]}
        size={42}
        background="rgba(157,184,255,0.16)"
        color={RIDER_COLORS.periwinkle}
        iconSize="s"
      />
      <View style={styles.flex}>
        <Text weight={700}>{title}</Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {task.area} · {detail}
        </Text>
      </View>
      <Text variant="caption" tone="muted">
        {f.window(task.window)}
      </Text>
    </PressableCard>
  );
}

/** Rider shift home (prototype `r-home`): online switch, today's numbers, next task, queue. */
export function ShiftScreen() {
  const t = useTranslations();
  const f = useFormat();
  const { colors, scheme } = useTheme();
  const me = usePartnerMe();
  const tasks = useRiderTasks();
  const setShift = useSetShift();
  const rider = me.data?.role === 'rider' ? me.data : null;
  const online = rider?.online ?? false;

  return (
    <Screen
      back={false}
      title={t(online ? 'partner.tasks.onShift' : 'partner.tasks.goOnline')}
      barTitle={rider?.name}
      leading={
        <View>
          <Text variant="caption" tone="muted">
            {t('partner.tasks.zone', { zone: tasks.data?.zone ?? rider?.zone ?? '' })}
          </Text>
          <Text variant="label" weight={700}>
            {rider?.name ?? ''}
          </Text>
        </View>
      }
      trailing={
        <OnlineSwitch
          online={online}
          busy={setShift.isPending}
          onToggle={() => setShift.mutate(!online)}
        />
      }
    >
      <QueryState query={tasks} rows={3}>
        {({ stats, tasks: list }) => {
          const [next, ...queue] = list;
          return (
            <>
              <View style={styles.stats}>
                <Card style={styles.stat}>
                  <Text variant="caption" tone="muted">
                    {t('partner.tasks.statTasks')}
                  </Text>
                  <Text variant="label" weight={700}>{`${stats.done} / ${stats.total}`}</Text>
                </Card>
                <Card style={styles.stat}>
                  <Text variant="caption" tone="muted">
                    {t('partner.tasks.statToday')}
                  </Text>
                  <CountUp
                    variant="label"
                    weight={700}
                    value={stats.earningsToday}
                    format={f.countingMoney}
                  />
                </Card>
                <Card style={styles.stat}>
                  <Text variant="caption" tone="muted">
                    {t('partner.tasks.statCash')}
                  </Text>
                  <Text variant="label" weight={700} tone={RIDER_COLORS.gold}>
                    {f.money(stats.cashHeld)}
                  </Text>
                </Card>
              </View>
              {next ? (
                <>
                  <Text
                    variant="caption"
                    weight={700}
                    tone={scheme === 'dark' ? RIDER_COLORS.periwinkle : colors.primary}
                  >
                    {t('partner.tasks.nextUp')}
                  </Text>
                  <NextTaskCard task={next} onStart={() => router.push(taskRoute(next))} />
                </>
              ) : (
                <Card>
                  <EmptyState
                    title={t('partner.tasks.emptyTitle')}
                    body={t('partner.tasks.emptyBody')}
                  />
                </Card>
              )}
              {queue.length > 0 ? (
                <>
                  <Text variant="caption" weight={700} tone="muted">
                    {t('partner.tasks.queue')}
                  </Text>
                  {queue.map((task) => (
                    <QueueRow key={task.id} task={task} />
                  ))}
                </>
              ) : null}
            </>
          );
        }}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  switch: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 16,
    paddingRight: 6,
    borderRadius: 99,
  },
  knob: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: RIDER_COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, padding: 12, gap: 0 },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  flex: { flex: 1 },
});
