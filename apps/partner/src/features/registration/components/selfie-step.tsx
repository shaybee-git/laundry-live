import { Icon, SelfieFrame, Text, useTheme } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PhotoCapture } from '@/components/photo-capture';
import { type RegistrationDraft, updateDraft } from '../draft';

/** Live selfie in the face oval (front camera), matched with the CNIC photo on the server. */
export function SelfieStep({ draft }: { draft: RegistrationDraft }) {
  const t = useTranslations();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const hints = [
    t('partner.register.selfieHint1'),
    t('partner.register.selfieHint2'),
    t('partner.register.selfieHint3'),
  ];
  return (
    <>
      <SelfieFrame uri={draft.selfie?.uri} onPress={() => setOpen(true)} />
      <View style={styles.hints}>
        {hints.map((hint) => (
          <View key={hint} style={styles.hint}>
            <Icon name="check" size="s" color={colors.primary} />
            <Text variant="caption">{hint}</Text>
          </View>
        ))}
      </View>
      <PhotoCapture
        visible={open}
        kind="selfie"
        title={t('partner.register.steps.selfie')}
        facing="front"
        frame="selfie"
        hints={[t('partner.register.liveness')]}
        onClose={() => setOpen(false)}
        onCaptured={(selfie) => {
          updateDraft({ selfie });
          setOpen(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  hints: { gap: 8 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
