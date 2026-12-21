import { PayoutKind } from '@dhulai/contracts';
import { Card, Chip, Icon, Text, TextField, Toggle, useTheme } from '@dhulai/ui';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PhotoCapture } from '@/components/photo-capture';
import { PressableCard } from '@/components/pressable-card';
import { type RegistrationDraft, updateDraft } from '../draft';
import { formatCnic } from '../utils/validate';

/** Motorbike, optional licence, payout account, review and consent. */
export function VehicleStep({ draft, error }: { draft: RegistrationDraft; error?: string }) {
  const t = useTranslations();
  const { colors } = useTheme();
  const [licence, setLicence] = useState(false);
  return (
    <>
      <TextField
        label={t('partner.register.bike')}
        icon="bike"
        value={draft.bike}
        onChangeText={(bike) => updateDraft({ bike })}
        placeholder="LEB 7781"
        autoCapitalize="characters"
        maxLength={20}
        testID="reg-bike"
      />
      <PressableCard
        onPress={() => setLicence(true)}
        style={styles.row}
        accessibilityLabel={t('partner.register.licence')}
      >
        <Icon
          name={draft.licence ? 'check' : 'camera'}
          color={draft.licence ? colors['success-fg'] : colors.primary}
        />
        <Text weight={600} style={styles.flex}>
          {draft.licence ? t('partner.register.licenceAdded') : t('partner.register.licence')}
        </Text>
      </PressableCard>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {PayoutKind.options.map((kind) => (
          <Chip
            key={kind}
            label={t(`partner.payout.${kind}`)}
            selected={draft.payoutKind === kind}
            onPress={() => updateDraft({ payoutKind: kind })}
          />
        ))}
      </View>
      <TextField
        label={t('partner.register.account')}
        icon="wallet"
        value={draft.account}
        onChangeText={(account) => updateDraft({ account })}
        placeholder={
          draft.payoutKind === 'bank' ? 'PK36 HABB 0000 0011 2345 6702' : '0312 445 7788'
        }
        autoCapitalize="characters"
        keyboardType={draft.payoutKind === 'bank' ? 'default' : 'phone-pad'}
        maxLength={34}
        error={error}
        testID="reg-account"
      />
      <Card style={styles.review}>
        <Text weight={700}>{t('partner.register.review')}</Text>
        <View style={styles.row}>
          <View style={[styles.face, { backgroundColor: colors.soft }]}>
            {draft.selfie ? (
              <Image
                source={{ uri: draft.selfie.uri }}
                style={styles.face}
                accessibilityIgnoresInvertColors
              />
            ) : (
              <Icon name="user" color={colors.muted} />
            )}
          </View>
          <View style={styles.flex}>
            <Text weight={700}>{draft.name}</Text>
            <Text variant="caption" tone="muted">
              {formatCnic(draft.cnic) ?? draft.cnic} · {draft.zone}
            </Text>
            <Text variant="caption" tone="muted">
              {t('partner.register.reviewPhotos', {
                selfie: draft.selfie ? '✓' : '—',
                cnic: draft.cnicFront && draft.cnicBack ? '✓' : '—',
              })}
            </Text>
          </View>
        </View>
      </Card>
      <View style={styles.row}>
        <Toggle
          value={draft.agree}
          onChange={(agree) => updateDraft({ agree })}
          accessibilityLabel={t('partner.register.terms')}
          testID="reg-agree"
        />
        <Text variant="caption" style={styles.flex}>
          {t('partner.register.terms')}
        </Text>
      </View>
      <PhotoCapture
        visible={licence}
        kind="licence"
        title={t('partner.register.licence')}
        facing="back"
        frame="document"
        onClose={() => setLicence(false)}
        onCaptured={(photo) => {
          updateDraft({ licence: photo });
          setLicence(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  review: { gap: 10 },
  face: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  flex: { flex: 1 },
});
