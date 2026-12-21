'use client';

import { ApiError, useResendSignUpCode, useSignUp, useVerifySignUp } from '@dhulai/api-client';
import { BrandMark, Button, Icon, OtpInput, PasswordField, Text, TextField } from '@dhulai/ui-web';
import { normalizePkMobile } from '@dhulai/utils';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { simulatedCode } from '@/lib/api';
import { safeNext } from '@/lib/safe-next';
import { startSession } from '@/lib/session';
import { AuthLink } from '../components/auth-link';
import { useAuthError } from '../hooks/use-auth-error';
import { isStrongPassword, toEmail } from '../utils/identifier';
import { withNext } from './sign-in-screen';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;
const AUTOFILL_STEP_MS = 260;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type Field = 'phone' | 'email' | 'password';

/**
 * New account: mobile number, email and password, then the code emailed to
 * confirm the address. No code or SMS goes to the mobile number. The account
 * is created only when the server accepts the code.
 */
export function SignUpScreen() {
  const t = useTranslations();
  const router = useRouter();
  const rawNext = useSearchParams().get('next');
  const next = safeNext(rawNext, ROUTES.app);
  const signUp = useSignUp();
  const resend = useResendSignUpCode();
  const verify = useVerifySignUp();
  const authError = useAuthError();
  const codeError = useAuthError('code');
  const [number, setNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (!sentTo || wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [sentTo, wait]);

  // With the mock API the emailed code fills itself in for testers.
  useEffect(() => {
    if (!sentTo) return;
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
  }, [sentTo]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const phone = normalizePkMobile(number);
    const address = toEmail(email);
    const found: Partial<Record<Field, string>> = {};
    if (!phone) found.phone = t('auth.invalidPhone');
    if (!address) found.email = t('auth.invalidEmail');
    if (!isStrongPassword(password)) found.password = t('auth.passwordRule');
    setErrors(found);
    if (!phone || !address || found.password || signUp.isPending) return;
    signUp.mutate(
      { phone, email: address, password },
      {
        onSuccess: (sent) => {
          setSentTo(address);
          setWait(sent.resendInSeconds);
        },
        onError: (e) => {
          const errorCode = e instanceof ApiError ? e.code : null;
          // A code went out under a minute ago: carry on with that one.
          if (errorCode === 'RATE_LIMITED') {
            setSentTo(address);
            return;
          }
          const field: Field =
            errorCode === 'PHONE_TAKEN'
              ? 'phone'
              : errorCode === 'EMAIL_TAKEN'
                ? 'email'
                : 'password';
          setErrors({ [field]: authError(e) });
        },
      },
    );
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!sentTo || code.length !== CODE_LENGTH || verify.isPending) return;
    setError(undefined);
    verify.mutate(
      { email: sentTo, code },
      {
        onSuccess: (session) => {
          startSession('customer', session.userId);
          router.replace(next);
        },
        onError: (e) => {
          setError(codeError(e));
          setCode('');
        },
      },
    );
  };

  const again = () => {
    if (!sentTo) return;
    resend.mutate(sentTo, {
      onSuccess: (sent) => setWait(sent.resendInSeconds),
      onError: (e) => setError(codeError(e)),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-5 rounded-[32px] border border-rim bg-card p-6 md:p-8">
      {sentTo === null ? (
        <form noValidate onSubmit={send} className="flex flex-col gap-5">
          <BrandMark width={56} />
          <h1 className="m-0 font-display text-title text-ink">{t('auth.signUpHeading')}</h1>
          <Text tone="muted">{t('auth.signUpBody')}</Text>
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
            error={errors.phone}
            data-testid="phone-input"
          />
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
            error={errors.email}
            data-testid="email-input"
          />
          <PasswordField
            purpose="new"
            label={t('field.password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('field.passwordPlaceholder')}
            error={errors.password}
            data-testid="password-input"
          />
          <Button
            type="submit"
            title={t('auth.sendEmailCode')}
            fullWidth
            loading={signUp.isPending}
            testID="send-code"
          />
          <p className="m-0 flex items-center justify-center gap-1 font-body text-caption text-muted">
            {t('auth.haveAccount')}
            <AuthLink href={withNext(ROUTES.signIn, rawNext)}>{t('auth.signIn')}</AuthLink>
          </p>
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
            {t.rich('auth.sentToEmail', {
              email: sentTo,
              b: (chunks) => <b key="email">{chunks}</b>,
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
                loading={resend.isPending}
                onPress={again}
              />
            )}
          </div>
          <Button
            type="submit"
            title={t('auth.verifyCreate')}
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
