import { ApiError, useSignUp } from '@dhulai/api-client';
import { BrandMark, Button, PasswordField, Text, TextField } from '@dhulai/ui';
import { normalizePkMobile } from '@dhulai/utils';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { useAuthError } from '../hooks/use-auth-error';
import { isStrongPassword, toEmail } from '../utils/identifier';

type Field = 'phone' | 'email' | 'password';

/**
 * New account: mobile number, email and password. The server emails a code to
 * confirm the address; no code or SMS goes to the mobile number.
 */
export function SignUpScreen() {
  const t = useTranslations();
  const signUp = useSignUp();
  const authError = useAuthError();
  const [number, setNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const submit = () => {
    const phone = normalizePkMobile(number);
    const address = toEmail(email);
    const next: Partial<Record<Field, string>> = {};
    if (!phone) next.phone = t('auth.invalidPhone');
    if (!address) next.email = t('auth.invalidEmail');
    if (!isStrongPassword(password)) next.password = t('auth.passwordRule');
    setErrors(next);
    if (!phone || !address || next.password || signUp.isPending) return;
    signUp.mutate(
      { phone, email: address, password },
      {
        onSuccess: () => router.push(ROUTES.verify(address)),
        onError: (e) => {
          const code = e instanceof ApiError ? e.code : null;
          // A code went out under a minute ago: carry on with that one.
          if (code === 'RATE_LIMITED') {
            router.push(ROUTES.verify(address));
            return;
          }
          const field: Field =
            code === 'PHONE_TAKEN' ? 'phone' : code === 'EMAIL_TAKEN' ? 'email' : 'password';
          setErrors({ [field]: authError(e) });
        },
      },
    );
  };

  return (
    <Screen
      title={t('auth.signUpHeading')}
      barTitle={t('auth.signUpTitle')}
      above={<BrandMark width={64} />}
    >
      <Text tone="muted">{t('auth.signUpBody')}</Text>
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
        error={errors.phone}
        testID="phone-input"
      />
      <TextField
        label={t('field.email')}
        icon="user"
        value={email}
        onChangeText={setEmail}
        placeholder={t('field.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
        autoComplete="email"
        maxLength={254}
        error={errors.email}
        testID="email-input"
      />
      <PasswordField
        purpose="new"
        label={t('field.password')}
        value={password}
        onChangeText={setPassword}
        placeholder={t('field.passwordPlaceholder')}
        error={errors.password}
        onSubmitEditing={submit}
        returnKeyType="send"
        testID="password-input"
      />
      <Button
        title={t('auth.sendEmailCode')}
        fullWidth
        loading={signUp.isPending}
        onPress={submit}
        testID="send-code"
      />
      <View style={styles.row}>
        <Text variant="caption" tone="muted">
          {t('auth.haveAccount')}
        </Text>
        <Button
          title={t('auth.signIn')}
          variant="ghost"
          small
          onPress={() => (router.canGoBack() ? router.back() : router.replace(ROUTES.signIn))}
        />
      </View>
      <Text variant="caption" tone="muted" align="center">
        {t('auth.terms')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
});
