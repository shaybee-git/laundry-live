import { Zone } from '@dhulai/contracts';
import { Card, Chip, Icon, PasswordField, Text, TextField, useTheme } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { type RegistrationDraft, updateDraft } from '../draft';

/** The five zones the prototype offers first; the rest arrive as zones open. */
const ZONES = Zone.options.slice(0, 5);

/** Name and zone; a rider without an account also gives mobile, email and password. */
export function DetailsStep({
  draft,
  needsAccount,
  errors,
}: {
  draft: RegistrationDraft;
  needsAccount: boolean;
  /** Field errors from the server (email or mobile already in use). */
  errors: { phone?: string; email?: string; password?: string };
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
      {needsAccount ? (
        <>
          <TextField
            label={t('field.mobileNumber')}
            icon="phone"
            prefix="+92"
            value={draft.phone}
            onChangeText={(phone) => updateDraft({ phone })}
            placeholder="312 445 7788"
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            maxLength={14}
            error={errors.phone}
            testID="reg-phone"
          />
          <TextField
            label={t('field.email')}
            icon="user"
            value={draft.email}
            onChangeText={(email) => updateDraft({ email })}
            placeholder={t('field.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
            maxLength={254}
            error={errors.email}
            testID="reg-email"
          />
          <PasswordField
            purpose="new"
            label={t('field.password')}
            value={draft.password}
            onChangeText={(password) => updateDraft({ password })}
            placeholder={t('field.passwordPlaceholder')}
            error={errors.password}
            testID="reg-password"
          />
        </>
      ) : null}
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
      {needsAccount ? (
        <Card style={styles.note}>
          <Icon name="shield" color={colors.primary} />
          <Text variant="caption" style={styles.flex}>
            {t('partner.register.otpNote')}
          </Text>
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  zones: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
