import { type ComponentRef, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTranslations } from 'use-intl';
import { BarChart } from '../charts/bar-chart';
import { CHART_COLORS } from '../charts/chart-colors';
import { DonutChart } from '../charts/donut-chart';
import { FunnelChart } from '../charts/funnel-chart';
import { GradientBar } from '../charts/gradient-bar';
import { HBarChart } from '../charts/hbar-chart';
import { LineChart } from '../charts/line-chart';
import { Button } from '../components/button';
import { Card } from '../components/card';
import { RiderMarker } from '../components/rider-marker';
import { Text } from '../components/text';
import { useLocale } from '../i18n/locale-context';
import { CheckDraw } from '../motion/check-draw';
import { CountUp } from '../motion/count-up';
import { type Point, useFlyToBasket } from '../motion/fly-to-basket';
import { RouteLine } from '../motion/route-line';
import { BasketDock } from '../navigation/basket-dock';
import { KitRow, KitSection } from './kit-section';

type Measurable = ComponentRef<typeof View>;

/** Centre of a view in window coordinates. */
function centreOf(view: Measurable | null): Promise<Point | null> {
  return new Promise((resolve) => {
    if (!view) {
      resolve(null);
      return;
    }
    view.measureInWindow((x, y, width, height) => resolve({ x: x + width / 2, y: y + height / 2 }));
  });
}

const ROUTE: readonly (readonly [number, number])[] = [
  [16, 96],
  [70, 96],
  [70, 40],
  [150, 40],
  [150, 70],
  [230, 70],
  [230, 20],
  [290, 20],
];

export function KitMotion({ onPlaceOrder }: { onPlaceOrder: () => void }) {
  const t = useTranslations();
  const fly = useFlyToBasket();
  const reduceMotion = useReducedMotion();
  const [pieces, setPieces] = useState(8);
  const [replay, setReplay] = useState(0);
  const source = useRef<Measurable>(null);
  const target = useRef<Measurable>(null);

  const sendToBasket = async () => {
    const [from, to] = await Promise.all([centreOf(source.current), centreOf(target.current)]);
    if (from && to) fly(from, to, () => setPieces((n) => n + 1));
    else setPieces((n) => n + 1);
  };

  const cards: readonly [string, string][] = [
    [t('kit.press'), t('kit.pressBody')],
    [t('kit.spring'), t('kit.springBody')],
    [t('kit.pushPop'), t('kit.pushPopBody')],
    [t('kit.flyToBasket'), t('kit.flyBody')],
    [t('kit.liveTitle'), t('kit.liveBody')],
    [t('kit.scroll'), t('kit.scrollBody')],
  ];

  return (
    <KitSection title={t('kit.motion')} lead={t('kit.motionLead')}>
      {reduceMotion ? (
        <Text variant="caption" tone="primary">
          {t('kit.reduceMotion')}
        </Text>
      ) : null}
      <View style={styles.cards}>
        {cards.map(([title, body]) => (
          <Card key={title} style={styles.motionCard}>
            <Text variant="label">{title}</Text>
            <Text variant="caption" tone="muted">
              {body}
            </Text>
          </Card>
        ))}
      </View>
      <KitRow>
        <View ref={source} collapsable={false}>
          <Button
            title={t('kit.flyToBasket')}
            icon="plus"
            small
            onPress={() => void sendToBasket()}
          />
        </View>
        <Button title={t('kit.placeOrder')} variant="secondary" small onPress={onPlaceOrder} />
        <Button
          title={t('kit.replay')}
          variant="ghost"
          small
          onPress={() => setReplay((n) => n + 1)}
        />
      </KitRow>
      <BasketDock
        inline
        count={pieces}
        total={t('common.rupees', { amount: (130 * pieces).toLocaleString('en-PK') })}
        targetRef={target}
        onPress={() => undefined}
      />
      <Card style={styles.live}>
        <KitRow gap={12}>
          <CheckDraw size={56} playKey={replay} />
          <View style={styles.flex}>
            <Text variant="label">{t('kit.liveTitle')}</Text>
            <CountUp
              key={replay}
              value={18}
              variant="heading"
              tone="primary"
              format={(n) => t('order.arrivingIn', { minutes: Math.round(n) })}
            />
          </View>
          <RiderMarker />
        </KitRow>
        <View style={styles.route}>
          <RouteLine points={ROUTE} width={300} height={110} playKey={replay} />
        </View>
      </Card>
    </KitSection>
  );
}

export function KitCharts() {
  const t = useTranslations();
  const { locale } = useLocale();
  const [replay, setReplay] = useState(0);
  // Weekday initials from the platform, Monday 14 to Sunday 20 December 2026.
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
  const days = Array.from({ length: 7 }, (_, i) => weekday.format(Date.UTC(2026, 11, 14 + i)));

  return (
    <KitSection title={t('kit.charts')} lead={t('kit.chartsLead')}>
      <Button
        title={t('kit.replay')}
        variant="ghost"
        small
        icon="chart"
        onPress={() => setReplay((n) => n + 1)}
      />
      <Card style={styles.chart}>
        <Text variant="label">{t('kit.revenue')}</Text>
        <CountUp
          key={replay}
          value={184600}
          variant="title"
          format={(n) => t('common.rupees', { amount: Math.round(n).toLocaleString('en-PK') })}
        />
        <LineChart
          accessibilityLabel={t('kit.revenue')}
          values={[22, 26, 24, 31, 29, 36, 41]}
          compare={[20, 21, 25, 24, 27, 28, 30]}
          playKey={replay}
        />
      </Card>
      <Card style={styles.chart}>
        <Text variant="label">{t('tabs.orders')}</Text>
        <BarChart
          accessibilityLabel={t('tabs.orders')}
          values={[42, 55, 48, 61, 72, 88, 66]}
          highlight={5}
          labels={days}
          playKey={replay}
        />
      </Card>
      <Card style={styles.chart}>
        <Text variant="label">{t('kit.ordersByStatus')}</Text>
        <DonutChart
          accessibilityLabel={t('kit.ordersByStatus')}
          playKey={replay}
          segments={[
            { value: 46, color: CHART_COLORS.series[0], label: t('status.washing') },
            { value: 28, color: CHART_COLORS.series[1], label: t('status.outForDelivery') },
            { value: 18, color: CHART_COLORS.series[2], label: t('status.awaitingPickup') },
            { value: 8, color: CHART_COLORS.series[3], label: t('status.paymentFailed') },
          ]}
          center={
            <Text variant="heading" tabular>
              412
            </Text>
          }
        />
      </Card>
      <Card style={styles.chart}>
        <Text variant="label">{t('kit.funnel')}</Text>
        <FunnelChart
          playKey={replay}
          steps={[
            { label: t('kit.funnelOpened'), percent: 100, value: '12,480' },
            { label: t('kit.funnelBasket'), percent: 46, value: '5,740' },
            { label: t('kit.funnelCheckout'), percent: 28, value: '3,494' },
            { label: t('kit.funnelPaid'), percent: 22, value: '2,746' },
          ]}
        />
      </Card>
      <Card style={styles.chart}>
        <Text variant="label">{t('kit.zones')}</Text>
        <HBarChart
          playKey={replay}
          rows={[
            { label: 'Gulberg', percent: 92, value: '1,204' },
            { label: 'DHA', percent: 74, value: '968' },
            { label: 'Johar Town', percent: 58, value: '760' },
            { label: 'Model Town', percent: 41, value: '537' },
          ]}
        />
        <GradientBar percent={68} playKey={replay} />
      </Card>
    </KitSection>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  motionCard: { width: '48%', flexGrow: 1, gap: 4 },
  live: { gap: 12 },
  route: { alignItems: 'center' },
  chart: { gap: 10 },
});
