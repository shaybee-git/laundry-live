import { useUpdateMe } from '@dhulai/api-client';
import { BottomSheet, Button, TextField, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { useTranslations } from 'use-intl';

/** Change the name shown on orders and to riders. */
export function EditProfileSheet({
  visible,
  name,
  onClose,
}: {
  visible: boolean;
  name: string;
  onClose: () => void;
}) {
  const t = useTranslations();
  const toast = useToast();
  const update = useUpdateMe();
  // The parent remounts the sheet each time it opens, so this starts from the saved name.
  const [value, setValue] = useState(name);
  const valid = value.trim().length >= 2;
  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('account.edit')}>
      <TextField
        label={t('account.name')}
        value={value}
        onChangeText={setValue}
        autoComplete="name"
        textContentType="name"
        maxLength={80}
        error={valid ? undefined : t('field.required')}
      />
      <Button
        title={t('account.saveName')}
        fullWidth
        disabled={!valid}
        loading={update.isPending}
        onPress={() =>
          update.mutate(
            { name: value.trim() },
            {
              onSuccess: () => {
                onClose();
                toast.show(t('account.nameSaved'));
              },
            },
          )
        }
      />
    </BottomSheet>
  );
}
