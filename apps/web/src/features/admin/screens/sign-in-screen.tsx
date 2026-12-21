'use client';

import { ApiError, useAdminRequestOtp, useAdminVerifyOtp } from '@dhulai/api-client';
import { AdminEmail } from '@dhulai/contracts';
import { Button, OtpInput, Text, TextField } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { Logo } from '@/components/logo';
import { ROUTES } from '@/constants/routes';
import { simulatedCode } from '@/lib/api';
import { safeNext } from '@/lib/safe-next';
import { startSession } from '@/lib/session';

const CODE_LENGTH = 6;

/**
 * Admin sign-in: work email and a one-time code (decision O1). Invite-only:
 * the answer is the same whether or not the email has access.
 */
export function AdminSignInScreen() {
  const t = useTranslations();
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'), ROUTES.admin);
  const request = useAdminRequestOtp();
  const verify = useAdminVerifyOtp();
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!sentTo) return;
    let alive = true;
    void simulatedCode('admin').then((digits) => {
      if (alive && digits) setCode(digits);
    });
    return () => {
      alive = false;
    };
  }, [sentTo]);

  const errorOf = (e: unknown) =>
    e instanceof ApiError && e.code === 'OTP_INVALID'
      ? t('auth.wrongCode')
      : e instanceof ApiError && e.code === 'OTP_EXPIRED'
        ? t('auth.expired')
        : e instanceof ApiError && e.code === 'RATE_LIMITED'
          ? t('auth.tooMany')
          : t('app.errorBody');

  const send = (event: FormEvent) => {
    event.preventDefault();
    const parsed = AdminEmail.safeParse(email.trim().toLowerCase());
    if (!parsed.success) return setError(t('admin.auth.invalidEmail'));
    setError(undefined);
    request.mutate(parsed.data, {
      onSuccess: () => setSentTo(parsed.data),
      onError: (e) => setError(errorOf(e)),
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!sentTo || code.length !== CODE_LENGTH) return;
    setError(undefined);
    verify.mutate(
      { email: sentTo, code },
      {
        onSuccess: (session) => {
          startSession('admin', session.adminId);
          router.replace(next);
        },
        onError: (e) => {
          setError(errorOf(e));
          setCode('');
        },
      },
    );
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[linear-gradient(180deg,#13204A,#0B1533)] px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-5 rounded-[32px] border border-rim bg-card p-6 md:p-8">
        <Logo size={40} />
        {sentTo === null ? (
          <form noValidate onSubmit={send} className="flex flex-col gap-4">
            <span className="text-caption font-semibold text-primary">{t('admin.auth.admin')}</span>
            <h1 className="m-0 font-display text-title text-ink">{t('admin.auth.title')}</h1>
            <Text tone="muted">{t('admin.auth.body')}</Text>
            <TextField
              label={t('admin.auth.email')}
              icon="user"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              maxLength={120}
              error={error}
              data-testid="admin-email"
            />
            <Button
              type="submit"
              title={t('admin.auth.send')}
              fullWidth
              loading={request.isPending}
              testID="admin-send"
            />
            <Text variant="caption" tone="muted">
              {t('admin.auth.invite')}
            </Text>
          </form>
        ) : (
          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <h1 className="m-0 font-display text-title text-ink">{t('web.admin.signIn.code')}</h1>
            <Text tone="muted">{t('admin.auth.sentTo', { email: sentTo })}</Text>
            <OtpInput value={code} onChange={setCode} length={CODE_LENGTH} testID="admin-otp" />
            {error ? (
              <p role="alert" className="m-0 text-caption font-semibold text-danger-fg">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              title={t('auth.verify')}
              fullWidth
              disabled={code.length !== CODE_LENGTH}
              loading={verify.isPending}
              testID="admin-verify"
            />
            <Button
              title={t('web.admin.signIn.changeEmail')}
              variant="ghost"
              onPress={() => {
                setSentTo(null);
                setCode('');
              }}
            />
          </form>
        )}
      </div>
    </main>
  );
}
