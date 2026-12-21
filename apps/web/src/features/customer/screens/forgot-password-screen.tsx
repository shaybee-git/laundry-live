'use client';

import { useForgotPassword } from '@dhulai/api-client';
import { Button, Icon, Text, TextField } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { testResetToken } from '@/lib/api';
import { AuthLink } from '../components/auth-link';
import { useAuthError } from '../hooks/use-auth-error';
import { toEmail } from '../utils/identifier';

/**
 * Ask for a password reset link by email. The answer is the same whether or
 * not the email has an account, so the page never reveals who has one.
 */
export function ForgotPasswordScreen() {
  const t = useTranslations();
  const forgot = useForgotPassword();
  const authError = useAuthError();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState<{ email: string; minutes: number } | null>(null);
  const [testToken, setTestToken] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const address = toEmail(email);
    if (!address) {
      setError(t('auth.invalidEmail'));
      return;
    }
    setError(undefined);
    forgot.mutate(address, {
      onSuccess: (result) => {
        setSent({ email: address, minutes: result.expiresInMinutes });
        void testResetToken(address).then(setTestToken);
      },
      onError: (e) => setError(authError(e)),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-5 rounded-[32px] border border-rim bg-card p-6 md:p-8">
      <span className="flex size-16 items-center justify-center rounded-[22px] bg-tint-1 text-primary">
        <Icon name={sent ? 'check' : 'lock'} size="l" />
      </span>
      {sent ? (
        <div className="flex flex-col gap-5" aria-live="polite">
          <h1 className="m-0 font-display text-title text-ink">{t('auth.linkSentHeading')}</h1>
          <Text tone="muted">
            {t.rich('auth.linkSent', {
              email: sent.email,
              minutes: sent.minutes,
              b: (chunks) => <b key="email">{chunks}</b>,
            })}
          </Text>
          {testToken ? (
            // Client-side, so the in-tab mock (which holds the token) survives.
            <Link
              href={`${ROUTES.resetPassword}?token=${encodeURIComponent(testToken)}`}
              data-testid="open-test-link"
              className="glass-control inline-flex h-14 w-full items-center justify-center rounded-full bg-(--dh-c-control-fill) font-display font-semibold text-ink shadow-(--dh-c-control-shadow)"
            >
              {t('auth.openTestLink')}
            </Link>
          ) : null}
          <p className="m-0 flex justify-center">
            <AuthLink href={ROUTES.signIn}>{t('auth.backToSignIn')}</AuthLink>
          </p>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <h1 className="m-0 font-display text-title text-ink">{t('auth.forgotHeading')}</h1>
          <Text tone="muted">{t('auth.forgotBody')}</Text>
          <TextField
            label={t('field.email')}
            icon="user"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('field.emailPlaceholder')}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            error={error}
            data-testid="email-input"
          />
          <Button
            type="submit"
            title={t('auth.sendLink')}
            fullWidth
            loading={forgot.isPending}
            testID="send-link"
          />
          <p className="m-0 flex justify-center">
            <AuthLink href={ROUTES.signIn}>{t('auth.backToSignIn')}</AuthLink>
          </p>
        </form>
      )}
    </div>
  );
}
