import { useReportVendorIssue } from '@dhulai/api-client';
import type { VendorIssue } from '@dhulai/contracts';
import { BottomSheet, Button, Chip, TextField, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';

const KINDS: readonly VendorIssue['kind'][] = [
  'damage_found',
  'missing_item',
  'stain_wont_clear',
  'other',
];

/** "Report issue" on an order: goes to the admin as a ticket. */
export function IssueSheet({
  orderId,
  visible,
  onClose,
}: {
  orderId: string;
  visible: boolean;
  onClose: () => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const report = useReportVendorIssue();
  const [kind, setKind] = useState<VendorIssue['kind']>('damage_found');
  const [note, setNote] = useState('');

  const send = () =>
    report.mutate(
      { orderId, input: { kind, note: note.trim() } },
      {
        onSuccess: (receipt) => {
          toast.show(t('partner.issue.sent', { ticket: receipt.ticketNumber }));
          setNote('');
          onClose();
        },
        onError: () => toast.show(t('app.errorBody')),
      },
    );

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('partner.issue.title')}>
      <View style={styles.chips}>
        {KINDS.map((key) => (
          <Chip
            key={key}
            label={t(`partner.issue.kind.${key}`)}
            selected={kind === key}
            onPress={() => setKind(key)}
          />
        ))}
      </View>
      <TextField
        label={t('partner.issue.note')}
        value={note}
        onChangeText={setNote}
        maxLength={500}
        multiline
      />
      <Button
        title={t('partner.issue.send')}
        fullWidth
        loading={report.isPending}
        onPress={send}
        testID="send-issue"
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
