'use client';

import { useAddresses, useMe, usePaymentMethods, useUpdateMe } from '@dhulai/api-client';
import { Avatar, Button, Text, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { endSession } from '@/lib/session';
import { useFormat } from '@/lib/use-format';
import { lineOf } from '../components/address-picker';
import { MethodRow, WEB_METHODS } from '../components/method-row';
import { PageTitle } from '../components/page-title';
import { LoadingBlocks } from '../components/query-state';
import { WalletCard } from '../components/wallet-card';

function Profile() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const me = useMe();
  const updateMe = useUpdateMe();
  const [name, setName] = useState<string | null>(null);
  if (!me.data) return <LoadingBlocks rows={1} height={140} />;
  const m = me.data;
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!name || name.trim().length < 2) return;
    updateMe.mutate(
      { name: name.trim() },
      {
        onSuccess: () => {
          setName(null);
          toast.show(t('account.nameSaved'));
        },
      },
    );
  };
  return (
    <section
      aria-label={t('web.shop.profile')}
      className="glass-card flex flex-col gap-4 rounded-[28px] border border-rim bg-card p-5"
    >
      <div className="flex items-center gap-4">
        <Avatar name={m.name} size={56} />
        <span className="flex flex-1 flex-col">
          <Text variant="heading">{m.name}</Text>
          <Text variant="caption" tone="muted">
            {f.phone(m.phone)}
          </Text>
        </span>
        {name === null ? (
          <Button
            title={t('account.edit')}
            icon="edit"
            variant="ghost"
            small
            onPress={() => setName(m.name)}
          />
        ) : null}
      </div>
      {name !== null ? (
        <form onSubmit={save} className="flex items-end gap-2">
          <div className="flex-1">
            <TextField
              label={t('account.name')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              autoComplete="name"
            />
          </div>
          <Button type="submit" small title={t('account.saveName')} loading={updateMe.isPending} />
        </form>
      ) : null}
      <dl className="m-0 grid grid-cols-2 gap-3">
        {[
          { label: t('account.orders'), value: String(m.stats.orders) },
          { label: t('account.saved'), value: f.money(m.stats.saved) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-soft p-3">
            <dt className="text-caption text-muted">{s.label}</dt>
            <dd className="m-0 font-display text-heading text-ink tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Account (prototype `account` and `wallet`): profile, wallet, addresses, payment methods, sign out. */
export function AccountScreen() {
  const t = useTranslations();
  const toast = useToast();
  const router = useRouter();
  const addresses = useAddresses();
  const methods = usePaymentMethods();

  const signOut = () => {
    endSession('customer');
    toast.show(t('account.signedOut'));
    router.replace(ROUTES.home);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="flex flex-col gap-5">
        <PageTitle>{t('account.title')}</PageTitle>
        <Profile />
        <section aria-labelledby="addresses-title" className="flex flex-col gap-2">
          <Text variant="label" as="h2" id="addresses-title">
            {t('web.shop.addresses')}
          </Text>
          {addresses.data ? (
            addresses.data.length ? (
              <ul className="glass-card m-0 flex list-none flex-col divide-y divide-rim rounded-[24px] border border-rim bg-card px-4 py-1">
                {addresses.data.map((a) => (
                  <li key={a.id} className="flex min-h-[62px] flex-col justify-center">
                    <Text weight={700}>{a.label}</Text>
                    <Text variant="caption" tone="muted">
                      {lineOf(a)}
                    </Text>
                  </li>
                ))}
              </ul>
            ) : (
              <Text tone="muted">{t('web.shop.noAddresses')}</Text>
            )
          ) : (
            <LoadingBlocks rows={2} height={62} />
          )}
        </section>
        <section aria-labelledby="methods-title" className="flex flex-col gap-2">
          <Text variant="label" as="h2" id="methods-title">
            {t('web.shop.paymentMethods')}
          </Text>
          {methods.data ? (
            methods.data
              .filter(WEB_METHODS)
              .map((m) => <MethodRow key={m.id} method={m} detail={m.detail} />)
          ) : (
            <LoadingBlocks rows={3} height={74} />
          )}
        </section>
        <Button title={t('account.logout')} icon="logout" variant="secondary" onPress={signOut} />
      </div>
      <WalletCard />
    </div>
  );
}
