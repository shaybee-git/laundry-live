import { useTaskAction } from '@dhulai/api-client';
import type { RiderTaskDetail } from '@dhulai/contracts';
import { Button, Card, Icon, PressableScale, Text, TextField, useTheme } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';
import { RIDER_COLORS } from '@/constants/colors';
import { TaskGate } from '../components/task-gate';
import { useFinishTask, useTaskError } from '../hooks/use-finish-task';

function HandoverForm({ task }: { task: RiderTaskDetail }) {
  const t = useTranslations();
  const { colors } = useTheme();
  const action = useTaskAction();
  const finish = useFinishTask();
  const showError = useTaskError();
  const [tag, setTag] = useState('');
  const drop = task.kind === 'drop';
  const ready = tag.trim().length >= 4;

  const confirm = () =>
    action.mutate(
      drop
        ? { kind: 'drop', taskId: task.id, input: { bagTag: tag.trim() } }
        : { kind: 'collect', taskId: task.id, input: { bagTag: tag.trim() } },
      {
        onSuccess: () =>
          finish(t(drop ? 'partner.handover.dropped' : 'partner.handover.collected')),
        onError: showError,
      },
    );

  return (
    <Screen
      title={t(drop ? 'partner.handover.dropTitle' : 'partner.handover.collectTitle', {
        place: task.placeName,
      })}
      barTitle={t('partner.tasks.queueTitle', {
        kind: t(`partner.kind.${task.kind}`),
        number: task.orderNumber,
      })}
      footer={
        <ScreenFooter>
          <Button
            title={t(drop ? 'partner.handover.confirmDrop' : 'partner.handover.confirmCollect')}
            icon="check"
            variant={ready ? 'primary' : 'secondary'}
            disabled={!ready}
            fullWidth
            loading={action.isPending}
            onPress={confirm}
            testID="confirm-handover"
          />
        </ScreenFooter>
      }
    >
      <Card style={styles.row}>
        <Tile icon="store" background="rgba(157,184,255,0.16)" color={RIDER_COLORS.periwinkle} />
        <View style={styles.flex}>
          <Text weight={700}>{task.placeName}</Text>
          <Text variant="caption" tone="muted">
            {task.address}
          </Text>
        </View>
      </Card>
      <Text tone="muted">
        {t(drop ? 'partner.handover.dropBody' : 'partner.handover.collectBody', {
          pieces: task.pieces,
          bags: task.bagCount,
        })}
      </Text>
      <PressableScale
        onPress={() => setTag(task.bagTag ?? '')}
        accessibilityRole="button"
        accessibilityLabel={t('partner.pickup.scan')}
        style={[styles.scan, { backgroundColor: ready ? 'rgba(157,184,255,0.22)' : colors.card }]}
        testID="scan-tag"
      >
        <Icon
          name={ready ? 'check' : 'scan'}
          size="l"
          color={ready ? RIDER_COLORS.periwinkle : colors.ink}
        />
        <Text weight={700}>
          {ready ? t('partner.pickup.tag', { tag: tag.toUpperCase() }) : t('partner.pickup.scan')}
        </Text>
      </PressableScale>
      <TextField
        label={t('partner.handover.typeTag')}
        icon="tag"
        value={tag}
        onChangeText={setTag}
        placeholder="DH-20417"
        autoCapitalize="characters"
        maxLength={20}
        testID="tag-input"
      />
    </Screen>
  );
}

/** Drop the bag at the laundry, or collect it when ready: the tag must match the bag. */
export function HandoverScreen({ taskId }: { taskId: string }) {
  return <TaskGate taskId={taskId}>{(task) => <HandoverForm task={task} />}</TaskGate>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  scan: { height: 110, borderRadius: 24, alignItems: 'center', justifyContent: 'center', gap: 8 },
});
