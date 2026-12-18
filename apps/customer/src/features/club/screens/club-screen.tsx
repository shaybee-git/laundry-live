import { useClub, useJoinClub, usePaymentMethods } from '@dhulai/api-client';
import type { ClubPlan } from '@dhulai/contracts';
import { Button, Card, Icon, SegmentedControl, Text, Towels, useTheme, useToast } from '@dhulai/ui';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Tile } from '@/components/tile';
import { useFormat } from '@/lib/format';
import { useSession } from '@/lib/session';

function Hero() {
  const t = useTranslations();
  return (
    <View style={styles.hero}>
      <View style={styles.towels} pointerEvents="none">
        <Towels width={200} />
      </View>
      <Tile icon="crown" size={52} background="#9DB8FF" color="#172554" />
      <View style={styles.heroCopy}>
        <Text weight={700} tone="#FFFFFF" style={styles.heroTitle}>
          {t('club.heroTitle')}
        </Text>
        <Text variant="caption" tone="#C7D6FF">
          {t('club.heroBody')}
        </Text>
      </View>
    </View>
  );
}

function Perks() {
  const t = useTranslations();
  const { colors } = useTheme();
  const perks = [
    { icon: 'truck', label: t('club.pickups') },
    { icon: 'tag', label: t('club.off') },
    { icon: 'bolt', label: t('club.priority') },
    { icon: 'shield', label: t('club.cover') },
  ] as const;
  return (
    <Card style={styles.perks}>
      {perks.map((perk) => (
        <View key={perk.label} style={styles.perk}>
          <Tile
            icon={perk.icon}
            size={36}
            radius={12}
            iconSize="s"
            background={colors['tint-1']}
            color={colors.primary}
          />
          <Text weight={600}>{perk.label}</Text>
        </View>
      ))}
    </Card>
  );
}

function Plans({ plans, member }: { plans: ClubPlan[]; member: boolean }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const methods = usePaymentMethods();
  const join = useJoinClub();
  const [planId, setPlanId] = useState(plans[0]?.id ?? '');
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  if (!plan) return null;
  const method =
    methods.data?.find((m) => m.kind === 'card') ?? methods.data?.find((m) => !m.needsLinking);
  return (
    <>
      <SegmentedControl
        accessibilityLabel={t('club.plan')}
        value={plan.id}
        onChange={setPlanId}
        options={plans.map((p) => ({
          value: p.id,
          label:
            p.period === 'monthly'
              ? t('club.monthly')
              : t('club.yearly', { percent: p.savingPercent }),
        }))}
      />
      <View style={styles.price}>
        <View>
          <Text weight={700} style={styles.amount} tabular>
            {f.money(plan.price)}
          </Text>
          <Text variant="caption" tone="muted">
            {`${plan.period === 'monthly' ? t('club.perMonth') : t('club.perYear')} · ${t('club.sample')}`}
          </Text>
        </View>
        <Button
          title={member ? t('club.member') : t('club.join')}
          disabled={member || !method}
          loading={join.isPending}
          onPress={() =>
            method &&
            join.mutate(
              { planId: plan.id, paymentMethodId: method.id },
              { onSuccess: () => toast.show(t('club.welcome')) },
            )
          }
        />
      </View>
    </>
  );
}

function Referral({ code, give, get }: { code: string; give: number; get: number }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  return (
    <View style={[styles.refer, { backgroundColor: colors['tint-2'] }]}>
      <View style={styles.perk}>
        <Icon name="gift" color={colors.sky} />
        <Text weight={700} style={styles.flex}>
          {t('club.referTitle', { give: f.money(give), get: f.money(get) })}
        </Text>
      </View>
      <Text variant="caption" tone="muted">
        {t('club.referBody', { give: f.money(give), get: f.money(get) })}
      </Text>
      <View style={[styles.code, { backgroundColor: colors.card }]}>
        <Text weight={700} style={styles.codeText} selectable>
          {code}
        </Text>
        <Button
          title={t('club.copy')}
          icon="copy"
          small
          onPress={() => {
            void Clipboard.setStringAsync(code).then(() => toast.show(t('app.copied')));
          }}
        />
      </View>
    </View>
  );
}

/** Club tab (prototype `club`): membership plans and the referral code. */
export function ClubScreen() {
  const t = useTranslations();
  const session = useSession();
  const club = useClub();
  return (
    <Screen title={t('club.title')} back={false}>
      <Hero />
      <Perks />
      {session.signedIn ? (
        <QueryState query={club} rows={2}>
          {(data) => (
            <>
              <Plans plans={data.plans} member={data.member} />
              <Referral
                code={data.referral.code}
                give={data.referral.give}
                get={data.referral.get}
              />
            </>
          )}
        </QueryState>
      ) : (
        <SignInPrompt />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: {
    borderRadius: 30,
    padding: 22,
    overflow: 'hidden',
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #0E1A3D)',
  },
  towels: { position: 'absolute', right: -40, bottom: -50, opacity: 0.9 },
  heroCopy: { marginTop: 16, maxWidth: 200, gap: 8 },
  heroTitle: { fontSize: 26, lineHeight: 29 },
  perks: { gap: 12 },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  price: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amount: { fontSize: 30, lineHeight: 36 },
  refer: { borderRadius: 24, padding: 16, gap: 8 },
  code: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 6,
    paddingRight: 6,
    paddingLeft: 14,
  },
  codeText: { fontSize: 16, letterSpacing: 1.3 },
});
