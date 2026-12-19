import { usePartnerRequestOtp, usePartnerVerifyOtp } from '@dhulai/api-client';
import type { PartnerOtpPurpose, PartnerRole } from '@dhulai/contracts';
import { Button, OtpInput, Text, useTheme } from '@dhulai/ui';
import { formatPkMobile } from '@dhulai/utils';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { markPhoneVerified } from '@/features/registration';
import { useRiderDarkDefault } from '@/hooks/use-rider-theme';
import { simulatedSmsCode } from '@/lib/api';
import { startSession } from '@/lib/session';
import { useAuthError } from '../hooks/use-auth-error';

const CODE_LENGTH = 4;
const RESEND_SECONDS = 60;
const AUTOFILL_STEP_MS = 380;

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

type Params = { phone: string; role: PartnerRole; purpose: PartnerOtpPurpose };

/** Enter the SMS code. The server checks it; the mock "auto-fills" it like SMS Retriever. */
export function VerifyScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const { phone = '', role = 'rider', purpose = 'sign_in' } = useLocalSearchParams<Params>();
  const verify = usePartnerVerifyOtp();
  const resend = usePartnerRequestOtp();
  const authError = useAuthError();
  const riderDark = useRiderDarkDefault();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  useEffect(() => {
    if (!simulatedSmsCode) return;
    const digits = simulatedSmsCode;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setCode(digits.slice(0, i));
      if (i >= digits.length) clearInterval(timer);
    }, AUTOFILL_STEP_MS);
    return () => clearInterval(timer);
  }, []);

  const submit = () => {
    if (code.length !== CODE_LENGTH || verify.isPending) return;
    setError(undefined);
    verify.mutate(
      { phone, role, purpose, code },
      {
        onSuccess: (session) => {
          startSession(session.partnerId, session.role, phone);
          if (session.role === 'rider') riderDark();
          if (purpose === 'register') {
            markPhoneVerified();
            router.back();
          } else {
            if (router.canDismiss()) router.dismissAll();
            router.replace(ROUTES.start);
          }
        },
        onError: (e) => {
          setError(authError(e));
          setCode('');
        },
      },
    );
  };

  const again = () =>
    resend.mutate(
      { phone, role, purpose },
      {
        onSuccess: (sent) => setWait(sent.resendInSeconds),
        onError: (e) => setError(authError(e)),
      },
    );

  const complete = code.length === CODE_LENGTH;

  return (
    <Screen
      title={t('auth.enterCode', { length: CODE_LENGTH })}
      barTitle={t('auth.verifyTitle')}
      above={
        <Tile
          icon="chat"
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
            disabled={!complete}
            loading={verify.isPending}
            onPress={submit}
            testID="verify"
          />
        </ScreenFooter>
      }
    >
      <Text tone="muted">
        {t.rich('auth.sentTo', {
          phone: phone ? formatPkMobile(phone, 'international') : '',
          b: (chunks) => (
            <Text key="phone" weight={700}>
              {chunks}
            </Text>
          ),
        })}
      </Text>
      <OtpInput
        value={code}
        onChange={setCode}
        length={CODE_LENGTH}
        autoFocus={!simulatedSmsCode}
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
