import { useOrder, useRateOrder } from '@dhulai/api-client';
import type { Compliment } from '@dhulai/contracts';
import { Avatar, Button, Card, Chip, Icon, Text, TextField, useToast } from '@dhulai/ui';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { goBack, Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { useFormat } from '@/lib/format';
import { Star } from '../components/star';

const COMPLIMENTS: readonly {
  key: Compliment;
  label: 'onTime' | 'friendly' | 'careful' | 'packaging';
}[] = [
  { key: 'on_time', label: 'onTime' },
  { key: 'friendly', label: 'friendly' },
  { key: 'careful', label: 'careful' },
  { key: 'packaging', label: 'packaging' },
];
/** Tip choices in paisa (Rs 50, 100, 200). */
const TIPS = [5_000, 10_000, 20_000] as const;
const MAX_TIP_RUPEES = 5000;

/** Rate & tip (prototype `rate`): stars pop on a spring, compliments and a tip for the rider. */
export function RateScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const rate = useRateOrder(id);
  const [stars, setStars] = useState(0);
  const [compliments, setCompliments] = useState<Compliment[]>([]);
  const [tip, setTip] = useState<number | 'other'>(TIPS[1]);
  const [other, setOther] = useState('');

  const o = order.data;
  const rider = o?.rider?.name ?? '';
  const first = rider.split(' ')[0] ?? '';
  const tipPaisa =
    tip === 'other' ? Math.min(MAX_TIP_RUPEES, Number(other.replace(/\D/g, '')) || 0) * 100 : tip;

  const toggle = (c: Compliment) =>
    setCompliments((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]));

  const submit = () =>
    rate.mutate(
      { stars, compliments, tip: tipPaisa },
      {
        onSuccess: () => {
          toast.show(t('rate.thanks', { name: first }));
          goBack();
        },
      },
    );

  return (
    <Screen
      title={t('rate.how', { name: first })}
      barTitle={t('rate.title')}
      above={
        o?.rider ? (
          <Avatar name={o.rider.name} size={84} background="#315CF5" color="#FFFFFF" />
        ) : undefined
      }
      footer={
        <ScreenFooter>
          <Button
            title={stars ? t('rate.submitStars', { count: stars }) : t('rate.submit')}
            fullWidth
            disabled={!stars}
            loading={rate.isPending}
            onPress={submit}
            testID="submit-rating"
          />
        </ScreenFooter>
      }
    >
      {o ? (
        <Text tone="muted" style={styles.sub}>
          {t('rate.order', { order: o.number, when: f.dayMonth(o.deliveredAt ?? o.placedAt) })}
        </Text>
      ) : null}
      <View
        style={styles.stars}
        accessibilityRole="adjustable"
        accessibilityLabel={t('rate.pickStars')}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            on={n <= stars}
            label={t('rate.stars', { count: n })}
            onPress={() => setStars(n)}
          />
        ))}
      </View>
      <View style={styles.chips}>
        {COMPLIMENTS.map((c) => (
          <Chip
            key={c.key}
            label={t(`rate.${c.label}`)}
            selected={compliments.includes(c.key)}
            onPress={() => toggle(c.key)}
          />
        ))}
      </View>
      <Card style={styles.tipCard}>
        <Text variant="label" style={styles.f15}>
          {t('rate.tip', { name: first })}
        </Text>
        <View style={styles.tips}>
          {TIPS.map((amount) => (
            <View key={amount} style={styles.flex}>
              <Chip
                label={f.money(amount)}
                selected={tip === amount}
                onPress={() => setTip(amount)}
              />
            </View>
          ))}
          <View style={styles.flex}>
            <Chip
              label={t('rate.tipOther')}
              selected={tip === 'other'}
              onPress={() => setTip('other')}
            />
          </View>
        </View>
        {tip === 'other' ? (
          <TextField
            label={t('rate.tipOther')}
            prefix="Rs"
            value={other}
            onChangeText={(v) => setOther(v.replace(/\D/g, '').slice(0, 4))}
            keyboardType="number-pad"
          />
        ) : null}
        <View style={styles.note}>
          <Icon name="heart" size="s" />
          <Text variant="caption" tone="muted">
            {t('rate.tipNote')}
          </Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  sub: { marginTop: -8 },
  stars: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tipCard: { gap: 12 },
  tips: { flexDirection: 'row', gap: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
