'use client';

import { useResetPassword } from '@dhulai/api-client';
import { ResetToken } from '@dhulai/contracts';
import { Button, Icon, PasswordField, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { AuthLink } from '../components/auth-link';
import { useAuthError } from '../hooks/use-auth-error';
import { isStrongPassword } from '../utils/identifier';

/** Set a new password from the emailed link (/app/reset-password?token=…). */
export function ResetPasswordScreen() {
  const t = useTranslations();
  const router = useRouter();
  const toast = useToast();
  const token = useSearchParams().get('token') ?? '';
  const reset = useResetPassword();
  const authError = useAuthError();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const linkValid = ResetToken.safeParse(token).success;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const strong = isStrongPassword(password);
    setError(strong ? undefined : t('auth.passwordRule'));
    setConfirmError(confirm === password ? undefined : t('auth.passwordsDontMatch'));
    if (!strong || confirm !== password || reset.isPending) return;
    reset.mutate(
      { token, password },
      {
        onSuccess: () => {
          toast.show(t('auth.passwordSaved'));
          router.replace(ROUTES.signIn);
        },
        onError: (e) => setError(authError(e)),
      },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-5 rounded-[32px] border border-rim bg-card p-6 md:p-8">
      <span className="flex size-16 items-center justify-center rounded-[22px] bg-tint-1 text-primary">
        <Icon name="lock" size="l" />
      </span>
      <h1 className="m-0 font-display text-title text-ink">{t('auth.resetHeading')}</h1>
      {linkValid ? (
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <Text tone="muted">{t('auth.resetBody')}</Text>
          <PasswordField
            purpose="new"
            label={t('field.newPassword')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('field.passwordPlaceholder')}
            error={error}
            data-testid="password-input"
          />
          <PasswordField
            purpose="new"
            label={t('field.confirmPassword')}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={confirmError}
            data-testid="confirm-input"
          />
          <Button
            type="submit"
            title={t('auth.savePassword')}
            fullWidth
            loading={reset.isPending}
            testID="save-password"
          />
        </form>
      ) : (
        <>
          <Text tone="muted">{t('auth.linkInvalid')}</Text>
          <p className="m-0 flex justify-center">
            <AuthLink href={ROUTES.forgotPassword}>{t('auth.sendLink')}</AuthLink>
          </p>
        </>
      )}
    </div>
  );
}
