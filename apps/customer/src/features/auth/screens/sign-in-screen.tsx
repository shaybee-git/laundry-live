import { useRequestOtp } from '@dhulai/api-client';
import { BrandMark, Button, Text, TextField, useTheme, useToast } from '@dhulai/ui';
import { normalizePkMobile } from '@dhulai/utils';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { SocialButton } from '../components/social-button';
import { useAuthError } from '../hooks/use-auth-error';

/** Phone-first sign in (prototype `login`); Apple and Google come with the live app. */
export function SignInScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const requestOtp = useRequestOtp();
  const authError = useAuthError();
  const [number, setNumber] = useState('');
  const [error, setError] = useState<string | undefined>();

  const send = () => {
    const phone = normalizePkMobile(number);
    if (!phone) {
      setError(t('auth.invalidPhone'));
      return;
    }
    setError(undefined);
    requestOtp.mutate(phone, {
      onSuccess: () => router.push(ROUTES.verify(phone)),
      onError: (e) => setError(authError(e)),
    });
  };

  return (
    <Screen
      title={t('auth.welcome')}
      barTitle={t('auth.signInTitle')}
      above={<BrandMark width={64} />}
    >
      <Text tone="muted">{t('auth.welcomeBody')}</Text>
      <TextField
        label={t('field.mobileNumber')}
        icon="phone"
        prefix="+92"
        value={number}
        onChangeText={setNumber}
        placeholder={t('field.mobilePlaceholder')}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        maxLength={14}
        error={error}
        onSubmitEditing={send}
        returnKeyType="send"
        testID="phone-input"
      />
      <Button
        title={t('auth.sendCode')}
        fullWidth
        loading={requestOtp.isPending}
        onPress={send}
        testID="send-code"
      />
      <View style={styles.or}>
        <View style={[styles.hr, { backgroundColor: colors.rim }]} />
        <Text variant="caption" tone="muted">
          {t('auth.or')}
        </Text>
        <View style={[styles.hr, { backgroundColor: colors.rim }]} />
      </View>
      <SocialButton
        provider="apple"
        title={t('auth.apple')}
        onPress={() => toast.show(t('auth.socialSoon'))}
      />
      <SocialButton
        provider="google"
        title={t('auth.google')}
        onPress={() => toast.show(t('auth.socialSoon'))}
      />
      <Text variant="caption" tone="muted" align="center">
        {t('auth.terms')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  or: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 6 },
  hr: { flex: 1, height: 1 },
});
