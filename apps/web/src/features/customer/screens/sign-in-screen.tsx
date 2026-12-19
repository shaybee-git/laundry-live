'use client';

import { ApiError, useRequestOtp, useVerifyOtp } from '@dhulai/api-client';
import { BrandMark, Button, Icon, OtpInput, Text, TextField } from '@dhulai/ui-web';
import { formatPkMobile, normalizePkMobile } from '@dhulai/utils';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { simulatedCode } from '@/lib/api';
import { safeNext } from '@/lib/safe-next';
import { startSession } from '@/lib/session';

const CODE_LENGTH = 4;
const RESEND_SECONDS = 60;
const AUTOFILL_STEP_MS = 380;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function useAuthError() {
  const t = useTranslations();
  return (error: unknown): string => {
    if (!(error instanceof ApiError)) return t('app.errorBody');
    switch (error.code) {
      case 'OTP_INVALID':
        return t('auth.wrongCode');
      case 'OTP_EXPIRED':
        return t('auth.expired');
      case 'RATE_LIMITED':
        return t('auth.tooMany');
      case 'VALIDATION_FAILED':
        return t('auth.invalidPhone');
      default:
        return t('app.errorBody');
    }
  };
}

/** Phone sign-in with a one-time SMS code (prototype `login` and `otp`). Checked only on the server. */
export function SignInScreen() {
  const t = useTranslations();
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'), ROUTES.app);
  const requestOtp = useRequestOtp();
  const verify = useVerifyOtp();
  const authError = useAuthError();
  const [number, setNumber] = useState('');
  const [phone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (!phone || wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [phone, wait]);

  // With the mock API the code "arrives" and fills in, like SMS auto-fill on the phone.
  useEffect(() => {
    if (!phone) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    void simulatedCode('customer').then((digits) => {
      if (!digits) return;
      let i = 0;
      timer = setInterval(() => {
        i += 1;
        setCode(digits.slice(0, i));
        if (i >= digits.length) clearInterval(timer);
      }, AUTOFILL_STEP_MS);
    });
    return () => clearInterval(timer);
  }, [phone]);

  const send = (event?: FormEvent) => {
    event?.preventDefault();
    const normal = normalizePkMobile(number);
    if (!normal) {
      setError(t('auth.invalidPhone'));
      return;
    }
    setError(undefined);
    requestOtp.mutate(normal, {
      onSuccess: (sent) => {
        setPhone(normal);
        setWait(sent.resendInSeconds);
      },
      onError: (e) => setError(authError(e)),
    });
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!phone || code.length !== CODE_LENGTH || verify.isPending) return;
    setError(undefined);
    verify.mutate(
      { phone, code },
      {
        onSuccess: (session) => {
          startSession('customer', session.userId);
          router.replace(next);
        },
        onError: (e) => {
          setError(authError(e));
          setCode('');
        },
      },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-5 rounded-[32px] border border-rim bg-card p-6 md:p-8">
      {phone === null ? (
        <form noValidate onSubmit={send} className="flex flex-col gap-5">
          <BrandMark width={56} />
          <h1 className="m-0 font-display text-title text-ink">{t('auth.welcome')}</h1>
          <Text tone="muted">{t('auth.welcomeBody')}</Text>
          <TextField
            label={t('field.mobileNumber')}
            icon="phone"
            prefix="+92"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder={t('field.mobilePlaceholder')}
            inputMode="tel"
            autoComplete="tel"
            maxLength={14}
            error={error}
            data-testid="phone-input"
          />
          <Button
            type="submit"
            title={t('auth.sendCode')}
            fullWidth
            loading={requestOtp.isPending}
            testID="send-code"
          />
          <Text variant="caption" tone="muted" align="center">
            {t('auth.terms')}
          </Text>
        </form>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <span className="flex size-16 items-center justify-center rounded-[22px] bg-tint-1 text-primary">
            <Icon name="chat" size="l" />
          </span>
          <h1 className="m-0 font-display text-title text-ink">
            {t('auth.enterCode', { length: CODE_LENGTH })}
          </h1>
          <Text tone="muted">
            {t.rich('auth.sentTo', {
              phone: formatPkMobile(phone, 'international'),
              b: (chunks) => <b key="phone">{chunks}</b>,
            })}
          </Text>
          <OtpInput value={code} onChange={setCode} length={CODE_LENGTH} testID="otp" />
          <div aria-live="polite" className="flex min-h-11 items-center gap-2 text-caption">
            {error ? (
              <span className="font-semibold text-danger-fg">{error}</span>
            ) : wait > 0 ? (
              <>
                <span className="text-muted">{t('auth.didntGetIt')}</span>
                <b className="text-ink">{t('auth.resendIn', { time: clock(wait) })}</b>
              </>
            ) : (
              <Button
                title={t('auth.resend')}
                variant="ghost"
                small
                loading={requestOtp.isPending}
                onPress={() => send()}
              />
            )}
          </div>
          <Button
            type="submit"
            title={t('auth.verify')}
            fullWidth
            disabled={code.length !== CODE_LENGTH}
            loading={verify.isPending}
            testID="verify"
          />
        </form>
      )}
    </div>
  );
}
