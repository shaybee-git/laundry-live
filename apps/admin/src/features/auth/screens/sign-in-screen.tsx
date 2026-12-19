import { useAdminRequestOtp } from '@dhulai/api-client';
import { AdminEmail } from '@dhulai/contracts';
import { BrandMark, Button, Card, Icon, Text, TextField, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';

/**
 * Admin sign-in: work email and a one-time code, no passwords (owner decision
 * O3). Accounts are invite-only (O4); the server answers the same way for any
 * address, so the screen never reveals who is an admin.
 */
export function SignInScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const requestOtp = useAdminRequestOtp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();

  const send = () => {
    const parsed = AdminEmail.safeParse(email.trim().toLowerCase());
    if (!parsed.success) {
      setError(t('admin.auth.invalidEmail'));
      return;
    }
    setError(undefined);
    requestOtp.mutate(parsed.data, {
      onSuccess: () => router.push(ROUTES.verify(parsed.data)),
      onError: () => setError(t('app.errorBody')),
    });
  };

  return (
    <Screen
      back={false}
      title={t('admin.auth.title')}
      above={
        <View style={styles.brand}>
          <BrandMark width={52} />
          <Text variant="heading" weight={700}>
            {t('common.appName')}
          </Text>
          <View style={[styles.pill, { backgroundColor: colors['tint-1'] }]}>
            <Text variant="caption" weight={700} tone="primary">
              {t('admin.auth.admin')}
            </Text>
          </View>
        </View>
      }
    >
      <Text tone="muted">{t('admin.auth.body')}</Text>
      <TextField
        label={t('admin.auth.email')}
        icon="chat"
        value={email}
        onChangeText={setEmail}
        placeholder="name@dhulai.pk"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={120}
        error={error}
        onSubmitEditing={send}
        returnKeyType="send"
        testID="email-input"
      />
      <Button
        title={t('admin.auth.send')}
        fullWidth
        loading={requestOtp.isPending}
        onPress={send}
        testID="send-code"
      />
      <Card style={styles.note}>
        <Icon name="shield" color={colors.primary} />
        <Text variant="caption" style={styles.flex}>
          {t('admin.auth.invite')}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
