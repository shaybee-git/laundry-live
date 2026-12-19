'use client';

import { useAdminFinance, useAdminLedger, useMarkCashDeposited } from '@dhulai/api-client';
import type { AdminLedgerEntry, LedgerType } from '@dhulai/contracts';
import {
  Avatar,
  Button,
  Chip,
  DonutChart,
  LineChart,
  StatusPill,
  Text,
  useToast,
} from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { date, rs, rsCompact, rsSigned, time } from '@/lib/format';
import { AdminPage, Kpis, Panel } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';

const METHOD_COLORS = {
  card: '#315CF5',
  wallet: '#7DD3FC',
  mobile_wallet: '#A5B4FC',
  cod: '#F59E0B',
} as const;
const TYPES: readonly LedgerType[] = [
  'order_payment',
  'refund',
  'wallet_topup',
  'partner_payout',
  'cash_deposit',
];

/** Finance & cash (prototype `w-amoney`): every rupee in and out, cash with riders, the ledger. */
export function FinanceScreen() {
  const t = useTranslations('admin.finance');
  const tw = useTranslations('web.admin');
  const toast = useToast();
  const finance = useAdminFinance();
  const ledger = useAdminLedger();
  const deposit = useMarkCashDeposited();
  const [type, setType] = useState<LedgerType | 'all'>('all');
  const d = finance.data;

  const entries = (ledger.data?.items ?? []).filter((e) => type === 'all' || e.type === type);
  const columns: Column<AdminLedgerEntry>[] = [
    {
      key: 'at',
      header: tw('finance.when'),
      cell: (e) => `${date(e.at)}, ${time(e.at)}`,
      sort: (e) => e.at,
      csv: (e) => e.at,
    },
    {
      key: 'type',
      header: tw('finance.type'),
      cell: (e) => tw(`finance.kind.${e.type}`),
      sort: (e) => e.type,
      csv: (e) => tw(`finance.kind.${e.type}`),
    },
    {
      key: 'reference',
      header: tw('finance.reference'),
      cell: (e) => <b>{e.reference}</b>,
      sort: (e) => e.reference,
      csv: (e) => e.reference,
    },
    { key: 'method', header: tw('orders.payment'), cell: (e) => e.method, csv: (e) => e.method },
    {
      key: 'amount',
      header: tw('finance.amount'),
      cell: (e) => (
        <b className={e.amount >= 0 ? 'text-success-fg' : 'text-ink'}>{rsSigned(e.amount)}</b>
      ),
      sort: (e) => e.amount,
      csv: (e) => String(e.amount / 100),
      align: 'end',
    },
  ];

  return (
    <AdminPage access="finance" title={tw('nav.finance')} subtitle={tw('finance.subtitle')}>
      {!d ? (
        <LoadingBlocks rows={3} height={110} />
      ) : (
        <>
          <Kpis
            items={[
              {
                label: t('collected'),
                value: rs(d.collectedToday),
                note: `${d.changePercent >= 0 ? '+' : '–'}${Math.abs(d.changePercent)}%`,
                bad: d.changePercent < 0,
              },
              { label: t('net'), value: rs(d.netRevenue) },
              {
                label: t('cashHeld'),
                value: rs(d.cashHeld),
                note: t('toDeposit', {
                  count: d.riders.filter((r) => !r.deposited && r.cash > 0).length,
                }),
                bad: d.cashHeld > 0,
              },
              {
                label: t('partnerPayouts'),
                value: rs(d.dues.partnerPayouts),
                note: d.dues.payoutDay,
              },
              { label: t('riderEarnings'), value: rs(d.dues.riderEarnings) },
              {
                label: t('refunds'),
                value: rs(d.dues.refundsWeek),
                note: String(d.dues.refundsCount),
                bad: true,
              },
            ]}
          />
          <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Panel
              title={t('inOut')}
              trailing={
                <span className="flex gap-4 text-caption text-muted">
                  <span className="flex items-center gap-1">
                    <i className="h-[3px] w-3 bg-[#315CF5]" />
                    {t('in')}
                  </span>
                  <span className="flex items-center gap-1">
                    <i className="h-[3px] w-3 bg-[#F59E0B]" />
                    {t('out')}
                  </span>
                </span>
              }
            >
              <LineChart
                values={d.moneyIn}
                compare={d.moneyOut}
                height={190}
                accessibilityLabel={t('inOut')}
              />
            </Panel>
            <Panel title={t('byMethod')}>
              <div className="flex flex-wrap items-center gap-4">
                <DonutChart
                  segments={d.byMethod.map((m) => ({
                    value: m.percent,
                    color: METHOD_COLORS[m.key],
                    label: t(`method.${m.key}`),
                  }))}
                  size={120}
                  thickness={16}
                  accessibilityLabel={t('byMethod')}
                  center={
                    <b className="font-display text-[15px] text-ink">
                      {rsCompact(d.collectedToday)}
                    </b>
                  }
                />
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-caption">
                  {d.byMethod.map((m) => (
                    <li key={m.key} className="flex items-center gap-2">
                      <i
                        className="size-2.5 rounded-[3px]"
                        style={{ background: METHOD_COLORS[m.key] }}
                      />
                      <span className="text-ink">{t(`method.${m.key}`)}</span>
                      <b className="text-ink">{rs(m.amount)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </Panel>
          </div>
          <div className="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <div className="flex flex-col gap-3.5">
              <Panel title={t('cashWithRiders')}>
                <ul className="m-0 flex list-none flex-col p-0">
                  {d.riders
                    .filter((r) => r.cash > 0)
                    .map((r) => (
                      <li
                        key={r.riderId}
                        className="flex min-h-14 items-center gap-3 border-t border-rim py-2 first:border-t-0"
                      >
                        <Avatar name={r.name} size={36} />
                        <span className="flex flex-1 flex-col">
                          <Text weight={700}>{r.name}</Text>
                          <Text variant="caption" tone="muted">
                            {rs(r.cash)}
                          </Text>
                        </span>
                        {r.deposited ? (
                          <StatusPill tone="success" label={t('depositedPill')} />
                        ) : (
                          <Button
                            small
                            title={t('mark')}
                            loading={deposit.isPending && deposit.variables === r.riderId}
                            onPress={() =>
                              deposit.mutate(r.riderId, {
                                onSuccess: () => toast.show(t('deposited', { name: r.name })),
                              })
                            }
                          />
                        )}
                      </li>
                    ))}
                </ul>
              </Panel>
              <Panel>
                <dl className="m-0 flex flex-col gap-2 text-caption">
                  {[
                    [t('walletBalances'), `${rs(d.dues.walletBalances)} ${t('held')}`],
                    [t('cardFees'), `${rs(d.dues.cardFees)} · ${d.dues.cardFeePercent}%`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3">
                      <dt className="text-muted">{label}</dt>
                      <dd className="m-0 font-semibold text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            </div>
            {ledger.data ? (
              <DataTable
                caption={tw('finance.ledger')}
                rows={entries}
                columns={columns}
                rowKey={(e) => e.id}
                exportName="dhulai-ledger"
                toolbar={
                  <>
                    <Chip
                      label={tw('table.all')}
                      selected={type === 'all'}
                      onPress={() => setType('all')}
                    />
                    {TYPES.map((k) => (
                      <Chip
                        key={k}
                        label={tw(`finance.kind.${k}`)}
                        selected={type === k}
                        onPress={() => setType(k)}
                      />
                    ))}
                  </>
                }
              />
            ) : (
              <LoadingBlocks rows={3} height={56} />
            )}
          </div>
        </>
      )}
    </AdminPage>
  );
}
