import type { RiderTask } from '@dhulai/contracts';
import { Button, PressableScale, StatusPill, Text } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { RIDER_COLORS } from '@/constants/colors';
import { useFormat } from '@/lib/format';

/** The white "Next up" card on the shift home (prototype `r-home`). */
export function NextTaskCard({ task, onStart }: { task: RiderTask; onStart: () => void }) {
  const t = useTranslations();
  const f = useFormat();
  const chips = [
    f.pieces(task.pieces),
    task.cashToCollect > 0
      ? t('partner.tasks.cash', { amount: f.money(task.cashToCollect) })
      : t(`partner.pay.${task.payment}`),
    ...(task.hasGateCode ? [t('partner.tasks.gateCode')] : []),
  ];
  return (
    <PressableScale
      onPress={onStart}
      accessibilityRole="button"
      accessibilityLabel={`${t(`partner.kind.${task.kind}`)} ${task.placeName} ${task.orderNumber}`}
      testID="next-task"
    >
      <View style={styles.card}>
        <View style={styles.row}>
          <StatusPill
            tone="warning"
            label={t('partner.tasks.kindWindow', {
              kind: t(`partner.kind.${task.kind}`),
              window: f.window(task.window),
            })}
          />
          <Text variant="caption" weight={700} style={styles.ink}>
            {t('partner.tasks.distance', { km: task.distanceKm, minutes: task.etaMinutes })}
          </Text>
        </View>
        <View style={styles.gap4}>
          <Text variant="heading" weight={700} style={styles.ink}>
            {task.placeName} · {task.orderNumber}
          </Text>
          <Text variant="caption" style={styles.slate}>
            {task.address}
          </Text>
        </View>
        <View style={styles.chips}>
          {chips.map((chip) => (
            <StatusPill key={chip} tone="info" label={chip} />
          ))}
        </View>
        <Button
          title={t(task.arrived ? 'partner.tasks.continue' : 'partner.tasks.startNavigation')}
          icon="nav"
          fullWidth
          onPress={onStart}
          testID="start-navigation"
        />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: RIDER_COLORS.white, borderRadius: 28, padding: 18, gap: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gap4: { gap: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ink: { color: RIDER_COLORS.ink },
  slate: { color: RIDER_COLORS.slate },
});
