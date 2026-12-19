'use client';

import { useRiderDecision } from '@dhulai/api-client';
import { BottomSheet, Button, Chip, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type ReasonAction = 'decline' | 'ban';

const PRESETS = {
  decline: ['cnicUnclear', 'selfieMismatch', 'zoneFull'],
  ban: ['cashShort', 'complaints', 'fraud'],
} as const satisfies Record<ReasonAction, readonly string[]>;

/** Decline or ban always needs a reason; the rider sees it (same rules as the admin app). */
export function DecisionSheet({
  riderId,
  name,
  action,
  onClose,
}: {
  riderId: string;
  name: string;
  action: ReasonAction | null;
  onClose: () => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const decide = useRiderDecision();
  const [reason, setReason] = useState('');
  const kind = action ?? 'decline';
  const send = () =>
    decide.mutate(
      { riderId, decision: { action: kind, reason: reason.trim() } },
      {
        onSuccess: () => {
          toast.show(t(`admin.riders.toast.${kind}`, { name }));
          setReason('');
          onClose();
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
      <div className="flex flex-wrap gap-2">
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
      </div>
      <TextField
        label={t('admin.riders.reasonLabel')}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={200}
        data-testid="decision-reason"
      />
      <Button
        title={t(`admin.riders.confirm.${kind}`)}
        fullWidth
        disabled={reason.trim().length < 3}
        loading={decide.isPending}
        onPress={send}
        testID="decision-confirm"
      />
    </BottomSheet>
  );
}
