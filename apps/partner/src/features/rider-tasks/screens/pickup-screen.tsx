import { useTaskAction } from '@dhulai/api-client';
import type { RiderTaskDetail } from '@dhulai/contracts';
import { Button, Card, StatusPill, Text, TextField, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { type CapturedPhoto, PhotoCapture } from '@/components/photo-capture';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { CountRow } from '../components/count-row';
import { TaskGate } from '../components/task-gate';
import { ProofTiles, newBagTag } from '../components/proof-tiles';
import { useFinishTask, useTaskError } from '../hooks/use-finish-task';

function PickupForm({ task }: { task: RiderTaskDetail }) {
  const t = useTranslations();
  const toast = useToast();
  const action = useTaskAction();
  const finish = useFinishTask();
  const showError = useTaskError();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null);
  const [camera, setCamera] = useState(false);
  const [tag, setTag] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const expected = task.lines.reduce((sum, line) => sum + line.expected, 0);
  const counted = task.lines.reduce((sum, line) => sum + (counts[line.key] ?? 0), 0);
  const match = task.lines.every((line) => (counts[line.key] ?? 0) === line.expected);

  const confirm = () => {
    if (!match) return toast.show(t('partner.pickup.mismatch'));
    if (!tag) return toast.show(t('partner.pickup.needTag'));
    action.mutate(
      {
        kind: 'pickup',
        taskId: task.id,
        input: {
          counts: Object.fromEntries(task.lines.map((line) => [line.key, counts[line.key] ?? 0])),
          bagPhotoUploadId: photo?.uploadId ?? null,
          bagTag: tag,
          notes: notes.trim(),
        },
      },
      { onSuccess: () => finish(t('partner.pickup.done')), onError: showError },
    );
  };

  const fail = () =>
    action.mutate(
      { kind: 'fail', taskId: task.id, input: { reason: 'customer_unavailable', note: '' } },
      { onSuccess: () => finish(t('partner.tasks.failed')), onError: showError },
    );

  return (
    <Screen
      title={t('partner.pickup.title')}
      barTitle={t('partner.pickup.bar', { number: task.orderNumber })}
      footer={
        <ScreenFooter>
          <Button
            title={t('partner.pickup.confirm')}
            icon="check"
            variant={match && tag ? 'primary' : 'secondary'}
            fullWidth
            loading={action.isPending && action.variables.kind === 'pickup'}
            onPress={confirm}
            testID="confirm-pickup"
          />
          <Button
            title={t('partner.tasks.notAvailable')}
            variant="ghost"
            small
            onPress={fail}
            style={styles.centre}
          />
        </ScreenFooter>
      }
    >
      <View style={styles.row}>
        <Text variant="caption" tone="muted">
          {t('partner.pickup.expected', { count: expected })}
        </Text>
        <StatusPill tone={match ? 'success' : 'warning'} label={`${counted} / ${expected}`} />
      </View>
      <Card style={styles.lines}>
        {task.lines.map((line) => (
          <CountRow
            key={line.key}
            name={`${line.name} · ${t(`partner.service.${line.service}`)}`}
            expected={line.expected}
            count={counts[line.key] ?? 0}
            onChange={(count) => setCounts((prev) => ({ ...prev, [line.key]: count }))}
            testID={`count-${line.key}`}
          />
        ))}
      </Card>
      <ProofTiles
        photoUri={photo?.uri ?? null}
        onPhoto={() => setCamera(true)}
        tag={tag}
        onScan={() => setTag(newBagTag(task.orderNumber))}
      />
      <TextField
        label={t('partner.pickup.notes')}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('partner.pickup.notesHint')}
        maxLength={500}
        multiline
      />
      <PhotoCapture
        visible={camera}
        kind="bag_photo"
        title={t('partner.pickup.photo')}
        facing="back"
        frame="document"
        onClose={() => setCamera(false)}
        onCaptured={(captured) => {
          setPhoto(captured);
          setCamera(false);
        }}
      />
    </Screen>
  );
}

/** Pickup check-in (prototype `r-pickup`): count every piece with the customer, photo, tag. */
export function PickupScreen({ taskId }: { taskId: string }) {
  return <TaskGate taskId={taskId}>{(task) => <PickupForm task={task} />}</TaskGate>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lines: { gap: 4 },
  centre: { alignSelf: 'center' },
});
