import { ApiError, useAdminRequestOtp, useAdminVerifyOtp } from '@dhulai/api-client';
import { Button, OtpInput, Text, useTheme } from '@dhulai/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { simulatedEmailCode } from '@/lib/api';
import { startSession } from '@/lib/session';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;
const AUTOFILL_STEP_MS = 300;

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Enter the emailed code. The server checks it; the mock fills it in for you. */
export function VerifyScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const verify = useAdminVerifyOtp();
  const resend = useAdminRequestOtp();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  useEffect(() => {
    if (!simulatedEmailCode) return;
    const digits = simulatedEmailCode;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setCode(digits.slice(0, i));
      if (i >= digits.length) clearInterval(timer);
    }, AUTOFILL_STEP_MS);
    return () => clearInterval(timer);
  }, []);

  const message = (e: unknown) => {
    if (!(e instanceof ApiError)) return t('app.errorBody');
    if (e.code === 'OTP_EXPIRED') return t('auth.expired');
    if (e.code === 'RATE_LIMITED') return t('auth.tooMany');
    if (e.code === 'OTP_INVALID') return t('auth.wrongCode');
    return t('app.errorBody');
  };

  const submit = () => {
    if (code.length !== CODE_LENGTH || verify.isPending) return;
    setError(undefined);
    verify.mutate(
      { email, code },
      {
        onSuccess: (session) => {
          startSession(session.adminId, email);
          if (router.canDismiss()) router.dismissAll();
          router.replace(ROUTES.start);
        },
        onError: (e) => {
          setError(message(e));
          setCode('');
        },
      },
    );
  };

  const again = () =>
    resend.mutate(email, {
      onSuccess: (sent) => setWait(sent.resendInSeconds),
      onError: (e) => setError(message(e)),
    });

  return (
    <Screen
      title={t('auth.enterCode', { length: CODE_LENGTH })}
      barTitle={t('auth.verifyTitle')}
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
      footer={
        <ScreenFooter>
          <Button
            title={t('auth.verify')}
            fullWidth
            disabled={code.length !== CODE_LENGTH}
            loading={verify.isPending}
            onPress={submit}
            testID="verify"
          />
        </ScreenFooter>
      }
    >
      <Text tone="muted">{t('admin.auth.sentTo', { email })}</Text>
      <OtpInput
        value={code}
        onChange={setCode}
        length={CODE_LENGTH}
        autoFocus={!simulatedEmailCode}
        testID="otp"
      />
      <View style={styles.status} accessibilityLiveRegion="polite">
        {error ? (
          <Text variant="caption" weight={600} tone={colors['danger-fg']}>
            {error}
          </Text>
        ) : wait > 0 ? (
          <>
            <Text variant="caption" tone="muted">
              {t('auth.didntGetIt')}
            </Text>
            <Text variant="caption" weight={700}>
              {t('auth.resendIn', { time: clock(wait) })}
            </Text>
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
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
});
