import { useSignIn } from '@dhulai/api-client';
import { BrandMark, Button, PasswordField, Text, TextField, useTheme, useToast } from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { startSession } from '@/lib/session';
import { SocialButton } from '../components/social-button';
import { useAuthError } from '../hooks/use-auth-error';
import { toIdentifier } from '../utils/identifier';

/** Leave the sign-in flow: back to where the guest started, or Home. */
export function finishSignIn() {
  if (router.canDismiss()) router.dismissAll();
  router.replace(ROUTES.home);
}

/**
 * Email or mobile number + password (prototype `login`). Signing in never
 * sends a code; the emailed code is only for creating an account.
 */
export function SignInScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const signIn = useSignIn();
  const authError = useAuthError();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [idError, setIdError] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  const submit = () => {
    const id = toIdentifier(identifier);
    setIdError(id ? undefined : t('auth.invalidIdentifier'));
    setError(password ? undefined : t('auth.passwordRequired'));
    if (!id || !password || signIn.isPending) return;
    signIn.mutate(
      { identifier: id, password },
      {
        onSuccess: () => {
          startSession(id.startsWith('+92') ? id : null);
          finishSignIn();
        },
        onError: (e) => setError(authError(e)),
      },
    );
  };

  return (
    <Screen
      title={t('auth.welcome')}
      barTitle={t('auth.signInTitle')}
      above={<BrandMark width={64} />}
    >
      <Text tone="muted">{t('auth.welcomeBody')}</Text>
      <TextField
        label={t('field.emailOrMobile')}
        icon="user"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder={t('field.emailOrMobilePlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="username"
        autoComplete="username"
        maxLength={254}
        error={idError}
        returnKeyType="next"
        testID="identifier-input"
      />
      <PasswordField
        purpose="current"
        label={t('field.password')}
        value={password}
        onChangeText={setPassword}
        error={error}
        onSubmitEditing={submit}
        returnKeyType="go"
        testID="password-input"
      />
      <View style={styles.forgot}>
        <Button
          title={t('auth.forgot')}
          variant="ghost"
          small
          onPress={() => router.push(ROUTES.forgotPassword)}
          testID="forgot"
        />
      </View>
      <Button
        title={t('auth.signIn')}
        fullWidth
        loading={signIn.isPending}
        onPress={submit}
        testID="sign-in"
      />
      <View style={styles.row}>
        <Text variant="caption" tone="muted">
          {t('auth.newHere')}
        </Text>
        <Button
          title={t('auth.createAccount')}
          variant="ghost"
          small
          onPress={() => router.push(ROUTES.signUp)}
          testID="create-account"
        />
      </View>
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
  forgot: { alignItems: 'flex-end', marginTop: -8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 6 },
  hr: { flex: 1, height: 1 },
});
