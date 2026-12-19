import { Card, CnicUpload, Icon, Text, TextField, useTheme } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PhotoCapture } from '@/components/photo-capture';
import { type RegistrationDraft, updateDraft } from '../draft';

type Side = 'cnicFront' | 'cnicBack';

/** CNIC number (#####-#######-#) and both sides in the document frame. */
export function CnicStep({ draft, error }: { draft: RegistrationDraft; error?: string }) {
  const t = useTranslations();
  const { colors } = useTheme();
  const [side, setSide] = useState<Side | null>(null);
  return (
    <>
      <TextField
        label={t('partner.register.cnic')}
        icon="id"
        value={draft.cnic}
        onChangeText={(cnic) => updateDraft({ cnic })}
        placeholder="35202-1234567-1"
        keyboardType="numbers-and-punctuation"
        maxLength={15}
        error={error}
        testID="reg-cnic"
      />
      <View style={styles.sides}>
        <CnicUpload side="front" uri={draft.cnicFront?.uri} onPress={() => setSide('cnicFront')} />
        <CnicUpload side="back" uri={draft.cnicBack?.uri} onPress={() => setSide('cnicBack')} />
      </View>
      <Card style={[styles.note, { backgroundColor: colors['tint-1'] }]}>
        <Icon name="shield" color={colors.primary} />
        <Text variant="caption" style={styles.flex}>
          {t('partner.register.cnicNote')}
        </Text>
      </Card>
      <PhotoCapture
        visible={side !== null}
        kind={side === 'cnicBack' ? 'cnic_back' : 'cnic_front'}
        title={t(side === 'cnicBack' ? 'upload.cnicBack' : 'upload.cnicFront')}
        facing="back"
        frame="document"
        hints={[t('partner.register.glare')]}
        onClose={() => setSide(null)}
        onCaptured={(photo) => {
          if (side) updateDraft({ [side]: photo });
          setSide(null);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  sides: { flexDirection: 'row', gap: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
