'use client';

import {
  ApiError,
  useAddresses,
  useBasket,
  usePlaceLookup,
  usePlaceSearch,
  useSaveAddress,
  useUpdateBasket,
} from '@dhulai/api-client';
import type { Address, PlaceSuggestion } from '@dhulai/contracts';
import { Button, Icon, Radio, SegmentedControl, Text, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { QueryState } from '@/components/query-state';

type Kind = Address['kind'];

/** "House 42, Main Boulevard, Gulberg III", without repeating the house when the street has it. */
export const lineOf = (a: Address) =>
  [a.street.includes(a.house) ? '' : a.house, a.street, a.area].filter(Boolean).join(', ');

/** Search a street or area, check we serve it, add house and rider note, save. */
function NewAddress({ onDone }: { onDone: () => void }) {
  const t = useTranslations();
  const toast = useToast();
  const save = useSaveAddress();
  const update = useUpdateBasket();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<PlaceSuggestion | null>(null);
  const [kind, setKind] = useState<Kind>('home');
  const [house, setHouse] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const search = usePlaceSearch(picked ? '' : query);
  const place = usePlaceLookup(picked?.location ?? null);
  const served = place.data?.served ?? true;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!picked || !place.data) return;
    setError(null);
    save.mutate(
      {
        kind,
        label:
          kind === 'home'
            ? t('address.home')
            : kind === 'office'
              ? t('address.office')
              : place.data.area,
        house: house.trim(),
        riderNote: note.trim(),
        location: picked.location,
      },
      {
        onSuccess: (address) =>
          update.mutate(
            { addressId: address.id },
            {
              onSuccess: () => {
                toast.show(t('address.saved'));
                onDone();
              },
            },
          ),
        onError: (e) =>
          setError(
            e instanceof ApiError && e.code === 'ZONE_NOT_SERVED'
              ? t('address.notServed')
              : t('app.errorBody'),
          ),
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-[24px] border border-rim bg-card p-4"
    >
      {picked ? (
        <div className="flex items-center gap-3">
          <span className="text-primary">
            <Icon name="pin" />
          </span>
          <span className="flex flex-1 flex-col">
            <Text weight={700}>{picked.title}</Text>
            <Text variant="caption" tone="muted">
              {picked.subtitle}
            </Text>
          </span>
          <Button
            title={t('basketScreen.change')}
            variant="ghost"
            small
            onPress={() => setPicked(null)}
          />
        </div>
      ) : (
        <>
          <TextField
            label={t('web.shop.searchArea')}
            icon="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('address.search')}
            maxLength={80}
            autoComplete="off"
          />
          {query.trim().length < 2 ? (
            <Text variant="caption" tone="muted">
              {t('web.shop.searchHint')}
            </Text>
          ) : search.data?.length === 0 ? (
            <Text variant="caption" tone="muted">
              {t('web.shop.noPlaces')}
            </Text>
          ) : (
            <ul className="m-0 flex list-none flex-col p-0">
              {search.data?.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setPicked(s)}
                    className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-2 text-start hover:bg-soft"
                  >
                    <Icon name="pin" size="s" />
                    <span className="flex flex-col">
                      <span className="font-semibold text-ink">{s.title}</span>
                      <span className="text-caption text-muted">{s.subtitle}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {picked ? (
        <>
          {!served || error ? (
            <p
              role="alert"
              className="m-0 rounded-2xl bg-danger-bg px-3 py-2 text-caption font-semibold text-danger-fg"
            >
              {error ?? t('address.notServed')}
            </p>
          ) : null}
          <SegmentedControl<Kind>
            accessibilityLabel={t('web.shop.kind')}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'home', label: t('address.home') },
              { value: 'office', label: t('address.office') },
              { value: 'other', label: t('custom.other') },
            ]}
          />
          <TextField
            label={t('address.house')}
            value={house}
            onChange={(e) => setHouse(e.target.value)}
            maxLength={60}
          />
          <TextField
            label={t('address.note')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
          />
          <Button
            type="submit"
            title={t('web.shop.useThis')}
            fullWidth
            disabled={!served || !place.data}
            loading={save.isPending || update.isPending}
          />
        </>
      ) : null}
    </form>
  );
}

/** Saved addresses as radio rows, plus a new one. The choice is saved on the basket. */
export function AddressPicker() {
  const t = useTranslations();
  const addresses = useAddresses();
  const basket = useBasket();
  const update = useUpdateBasket();
  const [adding, setAdding] = useState(false);
  const chosen = basket.data?.addressId ?? null;

  return (
    <QueryState query={addresses} rows={2}>
      {(list) => (
        <div className="flex flex-col gap-3">
          {list.length > 0 ? (
            <div role="radiogroup" aria-label={t('web.shop.where')} className="flex flex-col gap-2">
              {list.map((a) => (
                <label
                  key={a.id}
                  className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-[22px] border border-rim bg-card px-4 ${a.id === chosen ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`}
                >
                  <Radio
                    selected={a.id === chosen}
                    accessibilityLabel={a.label}
                    onPress={() => update.mutate({ addressId: a.id })}
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Text weight={700}>{a.label}</Text>
                    <Text variant="caption" tone="muted" className="truncate">
                      {lineOf(a)}
                    </Text>
                  </span>
                </label>
              ))}
            </div>
          ) : null}
          {adding || list.length === 0 ? (
            <NewAddress onDone={() => setAdding(false)} />
          ) : (
            <Button
              title={t('web.shop.newAddress')}
              icon="plus"
              variant="secondary"
              onPress={() => setAdding(true)}
            />
          )}
        </div>
      )}
    </QueryState>
  );
}
