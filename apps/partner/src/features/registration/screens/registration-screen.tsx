import { useApplyAsRider, usePartnerRequestOtp } from '@dhulai/api-client';
import { Button, Text, useTheme } from '@dhulai/ui';
import { normalizePkMobile } from '@dhulai/utils';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';
import { CnicStep } from '../components/cnic-step';
import { DetailsStep } from '../components/details-step';
import { SelfieStep } from '../components/selfie-step';
import { VehicleStep } from '../components/vehicle-step';
import { resetDraft, updateDraft, useDraft } from '../draft';
import { type DraftError, toApplication, validateStep } from '../utils/validate';

const STEPS = ['details', 'selfie', 'cnic', 'vehicle'] as const;

/** Become a rider in four steps (prototype `r-reg`); the phone is verified after step 1. */
export function RegistrationScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const session = useSession();
  const stored = useDraft();
  const requestOtp = usePartnerRequestOtp();
  const apply = useApplyAsRider();
  const [error, setError] = useState<DraftError | 'server' | null>(null);
  // A rider already signed in (verified phone, no application yet, or declined) skips the code.
  const signedInRider = session.signedIn && session.role === 'rider';
  // Their phone comes from the session.
  const draft =
    signedInRider && session.phone ? { ...stored, phone: session.phone.slice(3) } : stored;
  const step = draft.step;

  const next = () => {
    const problem = validateStep(step, draft);
    setError(problem);
    if (problem) return;
    if (step === 0 && !draft.phoneVerified && !signedInRider) {
      const phone = normalizePkMobile(draft.phone) ?? '';
      requestOtp.mutate(
        { phone, role: 'rider', purpose: 'register' },
        {
          onSuccess: () => router.push(ROUTES.verify(phone, 'rider', 'register')),
          onError: () => setError('server'),
        },
      );
      return;
    }
    if (step < 3) {
      updateDraft({ step: step + 1 });
      return;
    }
    const application = toApplication(draft);
    if (!application) return;
    apply.mutate(application, {
      onSuccess: () => {
        resetDraft();
        router.replace(ROUTES.application);
      },
      onError: () => setError('server'),
    });
  };

  const message = error
    ? error === 'server'
      ? t(step === 0 ? 'partner.auth.alreadyRider' : 'app.errorBody')
      : t(`partner.register.errors.${error}`)
    : undefined;

  return (
    <Screen
      title={t(`partner.register.steps.${STEPS[step] ?? 'details'}`)}
      barTitle={t('partner.register.title')}
      above={
        <View style={styles.above}>
          <View
            style={styles.progress}
            accessibilityLabel={t('partner.register.stepOf', { step: step + 1 })}
          >
            {STEPS.map((key, i) => (
              <View
                key={key}
                style={[styles.bar, { backgroundColor: i <= step ? colors.primary : colors.soft }]}
              />
            ))}
          </View>
          <Text variant="caption" weight={700} tone="primary">
            {t('partner.register.stepOf', { step: step + 1 })}
          </Text>
        </View>
      }
      footer={
        <ScreenFooter>
          {message && error !== 'cnic' && error !== 'account' ? (
            <Text
              variant="caption"
              weight={600}
              tone={colors['danger-fg']}
              align="center"
              accessibilityLiveRegion="polite"
            >
              {message}
            </Text>
          ) : null}
          <View style={styles.buttons}>
            {step > 0 ? (
              <Button
                title={t('common.back')}
                variant="secondary"
                onPress={() => {
                  setError(null);
                  updateDraft({ step: step - 1 });
                }}
                style={styles.back}
              />
            ) : null}
            <View style={styles.flex}>
              <Button
                title={t(step < 3 ? 'partner.register.continue' : 'partner.register.submit')}
                fullWidth
                loading={requestOtp.isPending || apply.isPending}
                onPress={next}
                testID="reg-next"
              />
            </View>
          </View>
        </ScreenFooter>
      }
    >
      {step === 0 ? <DetailsStep draft={draft} phoneLocked={signedInRider} /> : null}
      {step === 1 ? <SelfieStep draft={draft} /> : null}
      {step === 2 ? (
        <CnicStep draft={draft} error={error === 'cnic' ? message : undefined} />
      ) : null}
      {step === 3 ? (
        <VehicleStep draft={draft} error={error === 'account' ? message : undefined} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  above: { gap: 10 },
  progress: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 6, borderRadius: 9 },
  buttons: { flexDirection: 'row', gap: 8 },
  back: { width: 100 },
  flex: { flex: 1 },
});
