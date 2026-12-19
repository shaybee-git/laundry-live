import { Zone } from '@dhulai/contracts';
import { Card, Chip, Icon, Text, TextField, useTheme } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { type RegistrationDraft, updateDraft } from '../draft';

/** The five zones the prototype offers first; the rest arrive as zones open. */
const ZONES = Zone.options.slice(0, 5);

export function DetailsStep({
  draft,
  phoneLocked,
}: {
  draft: RegistrationDraft;
  phoneLocked: boolean;
}) {
  const t = useTranslations();
  const { colors } = useTheme();
  return (
    <>
      <TextField
        label={t('partner.register.name')}
        icon="user"
        value={draft.name}
        onChangeText={(name) => updateDraft({ name })}
        placeholder="Hamid Raza"
        autoComplete="name"
        textContentType="name"
        maxLength={60}
        testID="reg-name"
      />
      <TextField
        label={t('field.mobileNumber')}
        icon="phone"
        prefix="+92"
        value={draft.phone}
        onChangeText={(phone) => updateDraft({ phone, phoneVerified: false })}
        placeholder="312 445 7788"
        keyboardType="phone-pad"
        maxLength={14}
        editable={!phoneLocked}
        testID="reg-phone"
      />
      <View style={styles.zones}>
        <Text variant="label">{t('partner.register.zone')}</Text>
        <View style={styles.chips}>
          {ZONES.map((zone) => (
            <Chip
              key={zone}
              label={zone}
              selected={draft.zone === zone}
              onPress={() => updateDraft({ zone })}
            />
          ))}
        </View>
      </View>
      <Card style={styles.note}>
        <Icon name="shield" color={colors.primary} />
        <Text variant="caption" style={styles.flex}>
          {t('partner.register.otpNote')}
        </Text>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  zones: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
