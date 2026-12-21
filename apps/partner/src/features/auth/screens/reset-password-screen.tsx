import { usePartnerResetPassword } from '@dhulai/api-client';
import { ResetToken } from '@dhulai/contracts';
import { Button, PasswordField, Text, useTheme, useToast } from '@dhulai/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useAuthError } from '../hooks/use-auth-error';
import { isStrongPassword } from '../utils/identifier';

/** Set a new password from the emailed link (dhulai-partner://reset-password?token=…). */
export function ResetPasswordScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const { token = '' } = useLocalSearchParams<{ token: string }>();
  const reset = usePartnerResetPassword();
  const authError = useAuthError();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const linkValid = ResetToken.safeParse(token).success;

  const submit = () => {
    const strong = isStrongPassword(password);
    setError(strong ? undefined : t('auth.passwordRule'));
    setConfirmError(confirm === password ? undefined : t('auth.passwordsDontMatch'));
    if (!strong || confirm !== password || reset.isPending) return;
    reset.mutate(
      { token, password },
      {
        onSuccess: () => {
          toast.show(t('auth.passwordSaved'));
          if (router.canDismiss()) router.dismissAll();
          router.replace(ROUTES.signIn);
        },
        onError: (e) => setError(authError(e)),
      },
    );
  };

  return (
    <Screen
      title={t('auth.resetHeading')}
      barTitle={t('auth.resetTitle')}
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
      {linkValid ? (
        <>
          <Text tone="muted">{t('auth.resetBody')}</Text>
          <PasswordField
            purpose="new"
            label={t('field.newPassword')}
            value={password}
            onChangeText={setPassword}
            placeholder={t('field.passwordPlaceholder')}
            error={error}
            returnKeyType="next"
            testID="password-input"
          />
          <PasswordField
            purpose="new"
            label={t('field.confirmPassword')}
            value={confirm}
            onChangeText={setConfirm}
            error={confirmError}
            onSubmitEditing={submit}
            returnKeyType="done"
            testID="confirm-input"
          />
          <Button
            title={t('auth.savePassword')}
            fullWidth
            loading={reset.isPending}
            onPress={submit}
            testID="save-password"
          />
        </>
      ) : (
        <>
          <Text tone="muted">{t('auth.linkInvalid')}</Text>
          <Button
            title={t('auth.sendLink')}
            fullWidth
            onPress={() => router.replace(ROUTES.forgotPassword)}
          />
        </>
      )}
    </Screen>
  );
}
