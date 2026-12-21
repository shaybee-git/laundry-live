'use client';

import { useSendQuote } from '@dhulai/api-client';
import type { CustomQuoteRequest } from '@dhulai/contracts';
import { Button, StatusPill, Text, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { paisaFromRupees, rs } from '@/lib/format';
import { Panel } from './admin-page';

function Quote({ q }: { q: CustomQuoteRequest }) {
  const t = useTranslations('admin');
  const toast = useToast();
  const send = useSendQuote();
  const [value, setValue] = useState(String(Math.round(q.estimate / 100)));
  const price = paisaFromRupees(value);
  return (
    <li className="flex flex-col gap-2 border-t border-rim py-3 first:border-t-0">
      <span className="flex items-center justify-between gap-2">
        <b className="text-ink">{q.name}</b>
        {q.quoted !== null ? (
          <StatusPill tone="success" label={rs(q.quoted)} />
        ) : (
          <StatusPill tone="warning" label={t('catalog.needsQuote')} />
        )}
      </span>
      <Text
        variant="caption"
        tone="muted"
      >{`${q.customerName} · ${t(`service.${q.service}`)}${q.notes ? ` · ${q.notes}` : ''}`}</Text>
      {q.quoted === null ? (
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (price)
              send.mutate(
                { quoteId: q.id, price },
                { onSuccess: () => toast.show(t('catalog.quoteSent', { name: q.customerName })) },
              );
          }}
        >
          <div className="flex-1">
            <TextField
              label={`${t('catalog.quote')} (Rs)`}
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              maxLength={7}
            />
          </div>
          <Button
            type="submit"
            small
            title={t('catalog.send')}
            disabled={!price || price < 100}
            loading={send.isPending}
          />
        </form>
      ) : null}
    </li>
  );
}

/** Custom quotes waiting for a price (prototype `w-acatalog`). */
export function QuotesPanel({ quotes }: { quotes: readonly CustomQuoteRequest[] }) {
  const t = useTranslations('admin.catalog');
  return (
    <Panel title={t('quotes', { count: quotes.filter((q) => q.quoted === null).length })}>
      <ul className="m-0 flex list-none flex-col p-0">
        {quotes.map((q) => (
          <Quote key={q.id} q={q} />
        ))}
      </ul>
    </Panel>
  );
}
