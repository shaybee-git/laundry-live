import { usePartnerForgotPassword } from '@dhulai/api-client';
import { Button, Text, TextField, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { testResetToken } from '@/lib/api';
import { useAuthError } from '../hooks/use-auth-error';
import { toEmail } from '../utils/identifier';

/**
 * Ask for a password reset link by email. The answer is the same whether or
 * not the email has an account, so the screen never reveals who has one.
 */
export function ForgotPasswordScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const forgot = usePartnerForgotPassword();
  const authError = useAuthError();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState<{ email: string; minutes: number } | null>(null);

  const submit = () => {
    const address = toEmail(email);
    if (!address) {
      setError(t('auth.invalidEmail'));
      return;
    }
    setError(undefined);
    forgot.mutate(address, {
      onSuccess: (result) => setSent({ email: address, minutes: result.expiresInMinutes }),
      onError: (e) => setError(authError(e)),
    });
  };

  if (sent) {
    const token = testResetToken(sent.email);
    return (
      <Screen
        title={t('auth.linkSentHeading')}
        barTitle={t('auth.forgotTitle')}
        above={
          <Tile
            icon="check"
            size={64}
            radius={22}
            iconSize="l"
            background={colors['tint-1']}
            color={colors.primary}
          />
        }
      >
        <Text tone="muted">
          {t.rich('auth.linkSent', {
            email: sent.email,
            minutes: sent.minutes,
            b: (chunks) => (
              <Text key="email" weight={700}>
                {chunks}
              </Text>
            ),
          })}
        </Text>
        {token ? (
          <Button
            title={t('auth.openTestLink')}
            variant="secondary"
            fullWidth
            onPress={() => router.replace(ROUTES.resetPassword(token))}
            testID="open-test-link"
          />
        ) : null}
        <Button
          title={t('auth.backToSignIn')}
          fullWidth
          onPress={() => router.back()}
          testID="back-to-sign-in"
        />
      </Screen>
    );
  }

  return (
    <Screen
      title={t('auth.forgotHeading')}
      barTitle={t('auth.forgotTitle')}
      above={
        <Tile
          icon="lock"
          size={64}
          radius={22}
          iconSize="l"
          background={colors['tint-1']}
          color={colors.primary}
        />
      }
    >
      <Text tone="muted">{t('auth.forgotBody')}</Text>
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
        error={error}
        onSubmitEditing={submit}
        returnKeyType="send"
        testID="email-input"
      />
      <Button
        title={t('auth.sendLink')}
        fullWidth
        loading={forgot.isPending}
        onPress={submit}
        testID="send-link"
      />
    </Screen>
  );
}
