'use client';

import { useAdminInsights } from '@dhulai/api-client';
import type { InsightsRange } from '@dhulai/contracts';
import {
  BarChart,
  DonutChart,
  FunnelChart,
  HBarChart,
  LineChart,
  SegmentedControl,
  StatusPill,
} from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { rsCompact } from '@/lib/format';
import { Kpis, Panel } from './admin-page';

const MIX_COLORS = {
  laundry: '#315CF5',
  dry_cleaning: '#7DD3FC',
  ironing: '#A5B4FC',
  express: '#F59E0B',
} as const;
const HOURS = ['8a', '9', '10', '11', '12', '1p', '2', '3', '4', '5', '6', '7'] as const;
const signed = (n: number, unit = '') => `${n >= 0 ? '+' : '–'}${Math.abs(n)}${unit}`;

/** Insights (prototype `w-admin`): revenue, service mix, inflow by hour, areas, funnel, KPIs. */
export function InsightsPanels() {
  const t = useTranslations('admin.insights');
  const tw = useTranslations('web.admin.overview');
  const [range, setRange] = useState<InsightsRange>('30');
  const insights = useAdminInsights(range);
  const d = insights.data;
  const rangeControl = (
    <div className="w-44">
      <SegmentedControl<InsightsRange>
        accessibilityLabel={tw('insightsRange')}
        value={range}
        onChange={setRange}
        options={[
          { value: '7', label: t('days', { count: 7 }) },
          { value: '30', label: t('days', { count: 30 }) },
        ]}
      />
    </div>
  );
  if (!d) return <LoadingBlocks rows={2} height={220} />;
  const opens = d.funnel[0]?.count || 1;
  const mix = d.serviceMix.map((s) => ({
    value: s.percent,
    color: MIX_COLORS[s.key],
    label: t(`mix.${s.key}`),
  }));
  const k = d.kpis;
  return (
    <>
      <div className="grid gap-3.5 xl:grid-cols-[2fr_1fr]">
        <Panel
          title={`${t('revenue')} · ${t('days', { count: Number(d.range) })}`}
          trailing={rangeControl}
        >
          <div className="flex items-center gap-3">
            <b className="font-display text-[28px] font-bold text-ink">{rsCompact(d.revenue)}</b>
            <StatusPill
              tone={d.revenueChangePercent >= 0 ? 'success' : 'danger'}
              label={tw('vsLast', { percent: signed(d.revenueChangePercent) })}
            />
          </div>
          <LineChart
            values={d.revenueSeries}
            height={200}
            accessibilityLabel={t('revenue')}
            playKey={d.range}
          />
        </Panel>
        <Panel title={t('mixTitle')}>
          <div className="flex flex-wrap items-center gap-5">
            <DonutChart
              segments={mix}
              size={130}
              thickness={16}
              accessibilityLabel={t('mixTitle')}
              playKey={d.range}
              center={
                <span className="flex flex-col items-center">
                  <b className="font-display text-[18px] text-ink">
                    {d.totalOrders.toLocaleString('en-US')}
                  </b>
                  <span className="text-caption text-muted">{t('orders')}</span>
                </span>
              }
            />
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-caption">
              {mix.map((m) => (
                <li key={m.label} className="flex items-center gap-2">
                  <i className="size-2.5 rounded-[3px]" style={{ background: m.color }} />
                  <span className="text-ink">{m.label}</span>
                  <b className="text-ink">{m.value}%</b>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
      <div className="grid gap-3.5 lg:grid-cols-3">
        <Panel
          title={t('byHour')}
          trailing={
            <span className="text-caption text-muted">{t('peak', { hours: d.peakHours })}</span>
          }
        >
          <BarChart
            values={d.ordersByHour}
            labels={HOURS}
            highlight={10}
            height={140}
            accessibilityLabel={t('byHour')}
            playKey={d.range}
          />
        </Panel>
        <Panel title={t('areas')}>
          <HBarChart
            playKey={d.range}
            rows={d.topAreas.map((a) => ({
              label: a.area,
              percent: a.percent,
              value: rsCompact(a.revenue),
            }))}
          />
        </Panel>
        <Panel title={t('conversion')}>
          <FunnelChart
            playKey={d.range}
            steps={d.funnel.map((s) => ({
              label: t(`funnel.${s.step}`),
              percent: Math.round((s.count / opens) * 100),
              value: s.count.toLocaleString('en-US'),
            }))}
          />
        </Panel>
      </div>
      <Kpis
        items={[
          {
            label: t('repeat'),
            value: `${k.repeatPercent}%`,
            note: signed(k.repeatDelta, ' pts'),
            bad: k.repeatDelta < 0,
          },
          {
            label: t('aov'),
            value: rsCompact(k.avgOrderValue),
            note: `${k.avgOrderValueDelta >= 0 ? '+' : '–'}${rsCompact(Math.abs(k.avgOrderValueDelta))}`,
            bad: k.avgOrderValueDelta < 0,
          },
          {
            label: t('turnaround'),
            value: `${k.turnaroundHours} h`,
            note: signed(k.turnaroundDelta, ' h'),
            bad: k.turnaroundDelta > 0,
          },
          {
            label: t('rating'),
            value: k.rating.toFixed(1),
            note: signed(k.ratingDelta),
            bad: k.ratingDelta < 0,
          },
        ]}
      />
    </>
  );
}
