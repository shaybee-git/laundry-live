'use client';

import { ApiError, useBasket, useSlots, useUpdateBasket } from '@dhulai/api-client';
import type { Slot } from '@dhulai/contracts';
import { Icon, Text, Toggle, useToast } from '@dhulai/ui-web';
import { karachiDayKey, karachiParts } from '@dhulai/utils';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { formatSlot, useFormat } from '@/lib/use-format';
import { QueryState } from '@/components/query-state';

const pad = (n: number) => String(n).padStart(2, '0');
const noonOf = (day: string) => new Date(`${day}T12:00:00+05:00`);

function noteOf(slot: Slot, t: ReturnType<typeof useTranslations<'slots'>>) {
  if (slot.availability === 'full') return t('full');
  if (slot.availability === 'few_left') return t('left', { count: slot.left });
  if (slot.availability === 'popular') return t('popular');
  return t('open');
}

/** Day strip and 2-hour slots with live capacity (prototype `schedule`). Saved on the server basket. */
export function SlotPicker() {
  const t = useTranslations('slots');
  const tApp = useTranslations('app');
  const f = useFormat();
  const toast = useToast();
  const slots = useSlots();
  const basket = useBasket();
  const update = useUpdateBasket();
  const [day, setDay] = useState<string | null>(null);
  const data = basket.data;

  let selected: { day: string; slotId: string } | null = null;
  if (data?.pickup && slots.data) {
    const key = karachiDayKey(new Date(data.pickup.start));
    const p = karachiParts(new Date(data.pickup.start));
    const slot = slots.data.days
      .find((d) => d.day === key)
      ?.slots.find((s) => s.start === `${pad(p.hour)}:${pad(p.minute)}`);
    if (slot) selected = { day: key, slotId: slot.id };
  }

  const choose = (selection: { day: string; slotId: string }) =>
    update.mutate(
      { slot: selection },
      {
        onError: (e) =>
          toast.show(
            e instanceof ApiError && e.code === 'SLOT_FULL' ? t('slotFull') : tApp('errorBody'),
          ),
      },
    );

  return (
    <QueryState query={slots} rows={2}>
      {(calendar) => {
        const today = karachiDayKey(new Date());
        const current =
          calendar.days.find((d) => d.day === (day ?? selected?.day)) ?? calendar.days[0];
        return (
          <div className="flex flex-col gap-4">
            <div role="tablist" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {calendar.days.map((d) => {
                const on = d.day === current?.day;
                const p = karachiParts(noonOf(d.day));
                const label = d.day === today ? tApp('today') : p.weekday;
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-label={`${label} ${p.day}`}
                    onClick={() => setDay(d.day)}
                    className={`flex h-[76px] w-[62px] shrink-0 flex-col items-center justify-center gap-1 rounded-[22px] ${on ? 'bg-primary text-on-primary shadow-[0_10px_24px_rgba(49,92,245,0.3)]' : 'border border-rim bg-card text-ink'}`}
                  >
                    <span className="text-caption font-semibold opacity-80">{label}</span>
                    <span className="font-display text-[20px] font-bold">{p.day}</span>
                  </button>
                );
              })}
            </div>
            <div
              role="radiogroup"
              aria-label={t('heading')}
              className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            >
              {current?.slots.map((slot) => {
                const on = selected?.day === current.day && selected.slotId === slot.id;
                const full = slot.availability === 'full';
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={full}
                    onClick={() => choose({ day: current.day, slotId: slot.id })}
                    data-testid={`slot-${slot.id}`}
                    className={`flex min-h-16 flex-col items-start justify-center rounded-[20px] border border-rim bg-card px-4 text-start disabled:opacity-45 ${on ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`}
                  >
                    <span className="font-bold text-ink">{formatSlot(slot.start, slot.end)}</span>
                    <span
                      className={`text-caption ${on ? 'font-semibold text-primary' : 'text-muted'}`}
                    >
                      {noteOf(slot, t)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3 rounded-[22px] border border-rim bg-card p-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-tint-2 text-sky">
                <Icon name="bolt" size="s" />
              </span>
              <span className="flex flex-1 flex-col">
                <Text weight={700}>{t('express')}</Text>
                <Text variant="caption" tone="muted">
                  {t('expressBody', { fee: f.money(calendar.expressFee) })}
                </Text>
              </span>
              <Toggle
                accessibilityLabel={t('express')}
                value={data?.express ?? false}
                disabled={!data}
                onChange={(express) => update.mutate({ express })}
              />
            </div>
            {data?.delivery ? (
              <div className="flex items-center gap-3 rounded-[22px] bg-tint-1 p-4">
                <span className="text-primary">
                  <Icon name="truck" />
                </span>
                <span className="flex flex-col">
                  <Text weight={700}>
                    {t('delivery', { when: f.dayMonth(data.delivery.start) })}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {t('sameWindow')}
                  </Text>
                </span>
              </div>
            ) : null}
          </div>
        );
      }}
    </QueryState>
  );
}
