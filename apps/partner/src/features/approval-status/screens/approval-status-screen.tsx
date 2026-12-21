import { usePartnerMe, useSetShift } from '@dhulai/api-client';
import type { RiderProfile } from '@dhulai/contracts';
import {
  Avatar,
  Button,
  Card,
  StatusPill,
  type StatusTone,
  Text,
  Timeline,
  type TimelineStep,
  useToast,
} from '@dhulai/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { ROUTES } from '@/constants/routes';
import { resetDraft } from '@/features/registration';
import { useFormat } from '@/lib/format';
import { endSession, useSession } from '@/lib/session';

const RING: Readonly<Record<RiderProfile['status'], string>> = {
  NONE: '#F59E0B',
  PENDING: '#F59E0B',
  APPROVED: '#22C55E',
  DECLINED: '#EF4444',
  BANNED: '#EF4444',
};
const PILL: Readonly<Record<RiderProfile['status'], StatusTone>> = {
  NONE: 'warning',
  PENDING: 'warning',
  APPROVED: 'success',
  DECLINED: 'danger',
  BANNED: 'danger',
};

/** Where the application stands (prototype `r-pending`); polls until the admin decides. */
export function ApprovalStatusScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const me = usePartnerMe();
  const setShift = useSetShift();
  const session = useSession();
  const rider = me.data?.role === 'rider' ? me.data : null;

  if (!session.signedIn) return <Redirect href={ROUTES.signIn} />;
  if (me.data?.role === 'vendor') return <Redirect href={ROUTES.vendorHome} />;
  if (rider?.status === 'NONE') return <Redirect href={ROUTES.register} />;

  const status = rider?.status ?? 'PENDING';
  const ok = status === 'APPROVED';
  const bad = status === 'DECLINED' || status === 'BANNED';
  const key = status.toLowerCase() as 'pending' | 'approved' | 'declined' | 'banned';
  const steps: TimelineStep[] = rider
    ? [
        {
          key: 'submitted',
          title: t('partner.status.submitted'),
          detail: rider.submittedAt ? f.dayMonth(rider.submittedAt) : '',
          icon: 'check',
          state: 'done',
        },
        {
          key: 'face',
          title: t('partner.status.faceMatched'),
          detail: t('partner.status.faceScore', { score: rider.faceMatchPercent ?? 0 }),
          icon: 'check',
          state: 'done',
        },
        {
          key: 'cnic',
          title: t('partner.status.cnicVerified'),
          detail: t('partner.status.cnicChecked'),
          icon: ok || bad ? 'check' : 'clock',
          state: ok || bad ? 'done' : 'current',
        },
        {
          key: 'admin',
          title: t('partner.status.adminApproval'),
          detail: ok
            ? t('partner.status.approvedBy', { name: rider.decidedBy ?? '' })
            : bad
              ? t('partner.status.notApproved')
              : t('partner.status.waiting'),
          icon: ok ? 'check' : bad ? 'x' : 'clock',
          state: ok ? 'done' : bad ? 'current' : 'upcoming',
        },
      ]
    : [];

  const goOnline = () =>
    setShift.mutate(true, { onSuccess: () => router.replace(ROUTES.riderHome) });

  const updateDocuments = () => {
    resetDraft();
    router.push(ROUTES.register);
  };

  return (
    <Screen
      back={false}
      title={t('partner.status.title')}
      footer={
        <ScreenFooter>
          {ok ? (
            <Button
              title={t('partner.status.goOnline')}
              icon="power"
              fullWidth
              loading={setShift.isPending}
              onPress={goOnline}
              testID="go-online"
            />
          ) : status === 'DECLINED' ? (
            <Button title={t('partner.status.update')} fullWidth onPress={updateDocuments} />
          ) : (
            <Button
              title={t('partner.support.title')}
              icon="help"
              variant="secondary"
              fullWidth
              onPress={() => toast.show(t('partner.support.toast'))}
            />
          )}
          <Button
            title={t('partner.profile.signOut')}
            variant="ghost"
            small
            onPress={endSession}
            style={styles.signOut}
          />
        </ScreenFooter>
      }
    >
      {!rider ? (
        <LoadingBlocks rows={3} />
      ) : (
        <View style={styles.center}>
          <View style={[styles.ring, { borderColor: RING[status] }]}>
            <Avatar name={rider.name} size={106} />
          </View>
          <StatusPill label={t(`partner.status.pill.${key}`)} tone={PILL[status]} />
          <Text variant="title" align="center" accessibilityRole="header" testID="status-title">
            {t(`partner.status.heading.${key}`, { name: rider.name.split(' ')[0] ?? '' })}
          </Text>
          <Text tone="muted" align="center">
            {ok
              ? t('partner.status.body.approved', { code: rider.riderCode ?? '' })
              : status === 'DECLINED'
                ? t('partner.status.body.declined', { reason: rider.declineReason ?? '' })
                : t(`partner.status.body.${key}`)}
          </Text>
          <Card style={styles.timeline}>
            <Timeline steps={steps} accessibilityLabel={t('partner.status.title')} />
          </Card>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 12 },
  ring: { borderWidth: 5, borderRadius: 64, padding: 0, marginTop: 8 },
  timeline: { alignSelf: 'stretch' },
  signOut: { alignSelf: 'center' },
});
