import { useRiderDecision } from '@dhulai/api-client';
import { BottomSheet, Button, Chip, TextField, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';

export type ReasonAction = 'decline' | 'ban';

const PRESETS = {
  decline: ['cnicUnclear', 'selfieMismatch', 'zoneFull'],
  ban: ['cashShort', 'complaints', 'fraud'],
} as const satisfies Record<ReasonAction, readonly string[]>;

/** Decline or ban always needs a reason; the rider sees it on their status screen. */
export function DecisionSheet({
  riderId,
  name,
  action,
  onClose,
  onDone,
}: {
  riderId: string;
  name: string;
  action: ReasonAction | null;
  onClose: () => void;
  onDone?: () => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const decide = useRiderDecision();
  const [reason, setReason] = useState('');
  const kind = action ?? 'decline';
  const valid = reason.trim().length >= 3;

  const send = () =>
    decide.mutate(
      { riderId, decision: { action: kind, reason: reason.trim() } },
      {
        onSuccess: () => {
          toast.show(t(`admin.riders.toast.${kind}`, { name }));
          setReason('');
          onClose();
          onDone?.();
        },
        onError: () => toast.show(t('app.errorBody')),
      },
    );

  return (
    <BottomSheet
      visible={action !== null}
      onClose={onClose}
      title={t(`admin.riders.sheet.${kind}`, { name })}
      testID="decision-sheet"
    >
      <View style={styles.chips}>
        {PRESETS[kind].map((key) => {
          const text = t(`admin.riders.reason.${key}`);
          return (
            <Chip
              key={key}
              label={text}
              selected={reason === text}
              onPress={() => setReason(text)}
            />
          );
        })}
      </View>
      <TextField
        label={t('admin.riders.reasonLabel')}
        value={reason}
        onChangeText={setReason}
        maxLength={200}
        multiline
        testID="decision-reason"
      />
      <Button
        title={t(`admin.riders.confirm.${kind}`)}
        fullWidth
        disabled={!valid}
        loading={decide.isPending}
        onPress={send}
        testID="confirm-decision"
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
