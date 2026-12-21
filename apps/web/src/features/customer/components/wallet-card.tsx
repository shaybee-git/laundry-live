'use client';

import { useTopUp, useWallet } from '@dhulai/api-client';
import type { LedgerEntry } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import { Button, Chip, Icon, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { time } from '@/lib/format';
import { useFormat } from '@/lib/use-format';
import { LoadingBlocks } from '@/components/query-state';

const LEDGER_ICON: Record<LedgerEntry['kind'], IconName> = {
  order: 'bag',
  top_up: 'plus',
  referral: 'gift',
  cashback: 'sparkle',
  refund: 'cash',
};

/** Dhulai Wallet (prototype `wallet`): balance, one-tap top-up and activity. */
export function WalletCard() {
  const t = useTranslations('walletScreen');
  const f = useFormat();
  const toast = useToast();
  const wallet = useWallet();
  const topUp = useTopUp();
  const [amount, setAmount] = useState<number | null>(null);
  const w = wallet.data;
  if (!w) return <LoadingBlocks rows={2} height={120} />;
  const chosen = amount ?? w.topUpAmounts[1] ?? w.topUpAmounts[0] ?? 0;

  const add = () => {
    if (!w.topUpMethod) return;
    topUp.mutate(
      { amount: chosen, paymentMethodId: w.topUpMethod.id },
      { onSuccess: () => toast.show(t('added', { amount: f.money(chosen) })) },
    );
  };

  return (
    <section aria-labelledby="wallet-title" className="flex flex-col gap-4">
      <div className="relative flex flex-col gap-4 overflow-hidden rounded-[30px] bg-[linear-gradient(150deg,#3D6BFF,#13204A)] p-6 text-white">
        <span
          aria-hidden="true"
          className="absolute -top-16 -right-14 size-56 rounded-full bg-[#9DB8FF]/25"
        />
        <div className="flex items-center justify-between">
          <h2 id="wallet-title" className="m-0 flex items-center gap-2 font-display text-label">
            <Icon name="wallet" size="s" />
            {t('name')}
          </h2>
          <span className="rounded-full bg-white/14 px-3 py-1 text-caption font-semibold">
            {t('active')}
          </span>
        </div>
        <div>
          <span className="text-caption text-[#C7D6FF]">{t('balance')}</span>
          <p className="m-0 font-display text-[42px] leading-[46px] font-bold tracking-[-0.02em] tabular-nums">
            {f.money(w.balance)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-caption font-semibold">
          {w.referralCredit > 0 ? (
            <span className="rounded-full bg-white/14 px-3 py-1">
              {t('referral', { amount: f.money(w.referralCredit) })}
            </span>
          ) : null}
          <span className="rounded-full bg-white/14 px-3 py-1">
            {t('cashback', { percent: w.cashbackPercent })}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Text variant="label">{t('topUp')}</Text>
        <div className="flex flex-wrap gap-2">
          {w.topUpAmounts.map((a) => (
            <Chip key={a} label={f.money(a)} selected={a === chosen} onPress={() => setAmount(a)} />
          ))}
        </div>
        <Button
          title={
            topUp.isPending
              ? t('adding')
              : w.topUpMethod
                ? t('add', { amount: f.money(chosen), method: w.topUpMethod.label })
                : t('noCard')
          }
          disabled={!w.topUpMethod}
          loading={topUp.isPending}
          onPress={add}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Text variant="label">{t('activity')}</Text>
        <ul className="glass-card m-0 flex list-none flex-col divide-y divide-rim rounded-[24px] border border-rim bg-card px-4 py-1">
          {w.ledger.map((entry) => {
            const credit = entry.amount > 0;
            return (
              <li key={entry.id} className="flex min-h-[62px] items-center gap-3">
                <span
                  className={`flex size-[38px] items-center justify-center rounded-xl ${credit ? 'bg-success-bg text-success-fg' : 'bg-soft text-ink'}`}
                >
                  <Icon name={LEDGER_ICON[entry.kind]} size="s" />
                </span>
                <span className="flex flex-1 flex-col">
                  <Text weight={600}>{entry.title}</Text>
                  <Text
                    variant="caption"
                    tone="muted"
                  >{`${f.dayMonth(entry.at)}, ${time(entry.at)}`}</Text>
                </span>
                <span
                  className={`font-bold tabular-nums ${credit ? 'text-success-fg' : 'text-ink'}`}
                >{`${credit ? '+' : '–'} ${f.money(Math.abs(entry.amount))}`}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
