import { ApiError, useApplyAsRider, usePartnerSignUp } from '@dhulai/api-client';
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

/**
 * Become a rider in four steps (prototype `r-reg`). Step 1 creates the account
 * (mobile, email, password; the email is confirmed by a code, no SMS).
 */
export function RegistrationScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const session = useSession();
  const draft = useDraft();
  const signUp = usePartnerSignUp();
  const apply = useApplyAsRider();
  const [error, setError] = useState<DraftError | 'server' | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ phone?: string; email?: string }>({});
  // A rider already signed in (no application yet, or declined) has an account.
  const signedInRider = session.signedIn && session.role === 'rider';
  const needsAccount = !signedInRider && !draft.accountCreated;
  const step = draft.step;

  const next = () => {
    const problem = validateStep(step, draft, step === 0 && needsAccount);
    setError(problem);
    setFieldErrors({});
    if (problem) return;
    if (step === 0 && needsAccount) {
      const phone = normalizePkMobile(draft.phone) ?? '';
      const email = draft.email.trim().toLowerCase();
      signUp.mutate(
        { phone, email, password: draft.password },
        {
          onSuccess: () => router.push(ROUTES.verify(email)),
          onError: (e) => {
            const code = e instanceof ApiError ? e.code : null;
            if (code === 'PHONE_TAKEN') setFieldErrors({ phone: t('auth.phoneTaken') });
            else if (code === 'EMAIL_TAKEN') setFieldErrors({ email: t('auth.emailTaken') });
            // A code went out under a minute ago: carry on with that one.
            else if (code === 'RATE_LIMITED') router.push(ROUTES.verify(email));
            else setError('server');
          },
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
      ? t('app.errorBody')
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
          {message &&
          error !== 'cnic' &&
          error !== 'account' &&
          error !== 'phone' &&
          error !== 'email' &&
          error !== 'password' ? (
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
                loading={signUp.isPending || apply.isPending}
                onPress={next}
                testID="reg-next"
              />
            </View>
          </View>
        </ScreenFooter>
      }
    >
      {step === 0 ? (
        <DetailsStep
          draft={draft}
          needsAccount={needsAccount}
          errors={{
            ...fieldErrors,
            ...(error === 'phone' ? { phone: message } : {}),
            ...(error === 'email' ? { email: message } : {}),
            ...(error === 'password' ? { password: message } : {}),
          }}
        />
      ) : null}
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
