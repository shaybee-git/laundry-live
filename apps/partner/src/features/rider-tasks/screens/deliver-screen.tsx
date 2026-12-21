import { ApiError, useTaskAction } from '@dhulai/api-client';
import type { RiderTaskDetail } from '@dhulai/contracts';
import { Avatar, Button, Card, KeypadCode, type KeypadCodeStatus, Text, Toggle } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { RIDER_COLORS } from '@/constants/colors';
import { useFormat } from '@/lib/format';
import { TaskGate } from '../components/task-gate';
import { useFinishTask, useTaskError } from '../hooks/use-finish-task';

function DeliverForm({ task }: { task: RiderTaskDetail }) {
  const t = useTranslations();
  const f = useFormat();
  const action = useTaskAction();
  const finish = useFinishTask();
  const showError = useTaskError();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<KeypadCodeStatus>('entering');
  const [cash, setCash] = useState(false);
  const cod = task.cashToCollect > 0;
  const ready = code.length === 4 && (!cod || cash);

  const type = (next: string) => {
    setStatus('entering');
    setCode(next);
  };

  // The code is checked on the server; a wrong one shakes and clears.
  const deliver = () =>
    action.mutate(
      {
        kind: 'deliver',
        taskId: task.id,
        input: { code, cashReceived: cod ? task.cashToCollect : null, doorPhotoUploadId: null },
      },
      {
        onSuccess: () => {
          setStatus('accepted');
          finish(t('partner.deliver.done'));
        },
        onError: (error) => {
          if (error instanceof ApiError && error.code === 'CODE_INVALID') {
            setStatus('rejected');
            setCode('');
          } else showError(error);
        },
      },
    );

  const fail = () =>
    action.mutate(
      { kind: 'fail', taskId: task.id, input: { reason: 'customer_unavailable', note: '' } },
      { onSuccess: () => finish(t('partner.tasks.failed')), onError: showError },
    );

  const payment = cod
    ? t('partner.tasks.cash', { amount: f.money(task.cashToCollect) })
    : t(`partner.pay.${task.payment}`);

  return (
    <Screen
      title=""
      barTitle={t('partner.deliver.bar', { number: task.orderNumber })}
      bottomInset={40}
    >
      <Card style={styles.row}>
        <Avatar
          name={task.contact.name}
          size={44}
          background={RIDER_COLORS.periwinkle}
          color={RIDER_COLORS.navy}
        />
        <View style={styles.flex}>
          <Text weight={700}>{task.contact.name}</Text>
          <Text variant="caption" tone="muted">
            {t('partner.deliver.summary', { pieces: task.pieces, bags: task.bagCount, payment })}
          </Text>
        </View>
      </Card>
      {cod ? (
        <Card style={styles.row}>
          <View style={styles.flex}>
            <Text weight={700}>
              {t('partner.deliver.cash', { amount: f.money(task.cashToCollect) })}
            </Text>
            <Text variant="caption" tone="muted">
              {t('partner.deliver.cashBody')}
            </Text>
          </View>
          <Toggle
            value={cash}
            onChange={setCash}
            accessibilityLabel={t('partner.deliver.cash', { amount: f.money(task.cashToCollect) })}
            testID="cash-received"
          />
        </Card>
      ) : null}
      <View style={styles.gap4}>
        <Text variant="heading" weight={700} style={styles.h1} accessibilityRole="header">
          {t('partner.deliver.title')}
        </Text>
        <Text variant="caption" tone="muted">
          {status === 'rejected' ? t('partner.deliver.wrong') : t('partner.deliver.body')}
        </Text>
      </View>
      <KeypadCode value={code} onChange={type} status={status} testID="delivery-code" />
      {ready ? (
        <Button
          title={t('partner.deliver.confirm')}
          icon="check"
          fullWidth
          loading={action.isPending}
          onPress={deliver}
          testID="mark-delivered"
        />
      ) : null}
      <Button
        title={t('partner.tasks.notAvailable')}
        variant="ghost"
        small
        onPress={fail}
        style={styles.centre}
      />
    </Screen>
  );
}

/** Delivery proof (prototype `r-deliver`): the customer's code on a big keypad. */
export function DeliverScreen({ taskId }: { taskId: string }) {
  return <TaskGate taskId={taskId}>{(task) => <DeliverForm task={task} />}</TaskGate>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  gap4: { gap: 4 },
  h1: { fontSize: 26 },
  centre: { alignSelf: 'center' },
});
