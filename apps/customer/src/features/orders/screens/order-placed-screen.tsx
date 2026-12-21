import { useMe, useOrder } from '@dhulai/api-client';
import { CheckDraw, Confetti, Icon, Text, successHaptic } from '@dhulai/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { SolidButton } from '@/components/solid-button';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';

const SOFT = '#C7D6FF';

/** Order placed (prototype `success`): the check draws itself, confetti falls, success haptic. */
export function OrderPlacedScreen() {
  const t = useTranslations();
  const f = useFormat();
  const insets = useSafeAreaInsets();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const me = useMe();

  useEffect(() => {
    successHaptic();
  }, []);

  const o = order.data;
  const saved = o ? o.bill.discount + o.bill.credit : 0;
  const rows = o
    ? ([
        { icon: 'cal', label: t('placed.pickup'), value: f.dayWindow(o.pickup) },
        { icon: 'truck', label: t('placed.delivery'), value: f.dayMonth(o.delivery.start) },
        {
          icon: 'card',
          label: o.payment.kind === 'cod' ? t('placed.cash') : t('placed.paidLabel'),
          value: saved
            ? t('placed.saved', { total: f.money(o.bill.total), saved: f.money(saved) })
            : f.money(o.bill.total),
        },
      ] as const)
    : [];

  return (
    <View style={styles.root}>
      <View style={[StyleSheet.absoluteFill, styles.bg]} />
      <Confetti />
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: 110 + insets.top - 40 }]}>
        <View style={styles.halo}>
          <View style={styles.disc}>
            <CheckDraw size={50} color="#172554" strokeWidth={2.6} />
          </View>
        </View>
        <View style={styles.copy}>
          {o ? (
            <View style={styles.badge}>
              <View style={styles.dot} />
              <Text variant="caption" weight={600} tone={SOFT}>
                {t('placed.badge', {
                  order: o.number,
                  state: o.payment.paid ? t('placed.paid') : t('placed.placed'),
                })}
              </Text>
            </View>
          ) : null}
          <Text
            variant="title"
            tone="#FFFFFF"
            align="center"
            accessibilityRole="header"
            style={styles.h1}
          >
            {t('placed.title', { name: me.data?.name.split(' ')[0] ?? '' })}
          </Text>
          <Text tone={SOFT} align="center">
            {t('placed.body')}
          </Text>
        </View>
        {o ? (
          <View style={styles.summary}>
            {rows.map((row, i) => (
              <Fragment key={row.label}>
                {i > 0 ? <View style={styles.hr} /> : null}
                <View style={styles.row}>
                  <Icon name={row.icon} size="s" color="#9DB8FF" />
                  <View style={styles.flex}>
                    <Text variant="caption" tone={SOFT}>
                      {row.label}
                    </Text>
                    <Text weight={700} tone="#FFFFFF">
                      {row.value}
                    </Text>
                  </View>
                </View>
              </Fragment>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(34, insets.bottom + 16) }]}>
        <SolidButton
          title={t('placed.track')}
          icon="pin"
          background="rgba(255,255,255,0.92)"
          color="#172554"
          onPress={() => router.replace(ROUTES.track(id))}
          testID="track-order"
        />
        <SolidButton
          title={t('placed.home')}
          background="rgba(255,255,255,0.1)"
          color="#FFFFFF"
          onPress={() => router.replace(ROUTES.home)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  bg: { backgroundImage: 'linear-gradient(180deg, #315CF5, #13204A)' },
  body: { paddingHorizontal: 20, paddingBottom: 200, alignItems: 'center', gap: 16 },
  halo: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: 'rgba(157,184,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disc: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#9DB8FF',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 0 10px rgba(157,184,255,0.12)',
  },
  copy: { alignItems: 'center', gap: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    borderRadius: 999,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(157,184,255,0.2)',
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: SOFT },
  h1: { fontSize: 30, lineHeight: 33 },
  summary: {
    alignSelf: 'stretch',
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  hr: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 10,
  },
});
