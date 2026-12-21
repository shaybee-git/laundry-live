'use client';

import { useSignIn } from '@dhulai/api-client';
import { BrandMark, Button, PasswordField, Text, TextField } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { safeNext } from '@/lib/safe-next';
import { startSession } from '@/lib/session';
import { AuthLink } from '../components/auth-link';
import { useAuthError } from '../hooks/use-auth-error';
import { toIdentifier } from '../utils/identifier';

/** Keeps `?next=` when moving between the sign-in, sign-up and reset pages. */
export function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

/**
 * Email or mobile number + password (prototype `login`). Signing in never
 * sends a code; the emailed code is only for creating an account.
 */
export function SignInScreen() {
  const t = useTranslations();
  const router = useRouter();
  const rawNext = useSearchParams().get('next');
  const next = safeNext(rawNext, ROUTES.app);
  const signIn = useSignIn();
  const authError = useAuthError();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [idError, setIdError] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const id = toIdentifier(identifier);
    setIdError(id ? undefined : t('auth.invalidIdentifier'));
    setError(password ? undefined : t('auth.passwordRequired'));
    if (!id || !password || signIn.isPending) return;
    signIn.mutate(
      { identifier: id, password },
      {
        onSuccess: (session) => {
          startSession('customer', session.userId);
          router.replace(next);
        },
        onError: (e) => setError(authError(e)),
      },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-5 rounded-[32px] border border-rim bg-card p-6 md:p-8">
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <BrandMark width={56} />
        <h1 className="m-0 font-display text-title text-ink">{t('auth.welcome')}</h1>
        <Text tone="muted">{t('auth.welcomeBody')}</Text>
        <TextField
          label={t('field.emailOrMobile')}
          icon="user"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder={t('field.emailOrMobilePlaceholder')}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          error={idError}
          data-testid="identifier-input"
        />
        <div className="flex flex-col gap-1">
          <PasswordField
            purpose="current"
            label={t('field.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
            data-testid="password-input"
          />
          <div className="-me-2.5 flex justify-end">
            <AuthLink href={ROUTES.forgotPassword} testID="forgot">
              {t('auth.forgot')}
            </AuthLink>
          </div>
        </div>
        <Button
          type="submit"
          title={t('auth.signIn')}
          fullWidth
          loading={signIn.isPending}
          testID="sign-in"
        />
        <p className="m-0 flex items-center justify-center gap-1 font-body text-caption text-muted">
          {t('auth.newHere')}
          <AuthLink href={withNext(ROUTES.signUp, rawNext)} testID="create-account">
            {t('auth.createAccount')}
          </AuthLink>
        </p>
        <Text variant="caption" tone="muted" align="center">
          {t('auth.terms')}
        </Text>
      </form>
    </div>
  );
}
