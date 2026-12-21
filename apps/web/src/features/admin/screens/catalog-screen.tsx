'use client';

import { useAdminCatalog, useSetItemVisible } from '@dhulai/api-client';
import type { AdminCatalogItem } from '@dhulai/contracts';
import { Icon, StatusPill, Toggle } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { LoadingBlocks } from '@/components/query-state';
import { asIcon } from '@/lib/icons';
import { rs } from '@/lib/format';
import { AddItemForm } from '../components/add-item-form';
import { AdminPage } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';
import { QuotesPanel } from '../components/quotes-panel';

/** Catalog & quotes (prototype `w-acatalog`). */
export function AdminCatalogScreen() {
  const t = useTranslations('admin');
  const tw = useTranslations('web.admin');
  const catalog = useAdminCatalog();
  const setVisible = useSetItemVisible();
  const d = catalog.data;
  const price = (it: AdminCatalogItem, k: 'laundry' | 'dry_cleaning' | 'ironing') => it.prices[k];
  const columns: Column<AdminCatalogItem>[] = [
    {
      key: 'name',
      header: tw('catalog.item'),
      cell: (it) => (
        <span className={`flex items-center gap-2 ${it.visible ? '' : 'opacity-50'}`}>
          <span className="flex size-[34px] items-center justify-center rounded-[10px] bg-tint-1 text-primary">
            <Icon name={asIcon(it.icon)} size="s" />
          </span>
          <b>{it.name}</b>
          {it.isNew ? <StatusPill tone="live" label={t('catalog.new')} /> : null}
        </span>
      ),
      sort: (it) => it.name,
      csv: (it) => it.name,
    },
    {
      key: 'category',
      header: tw('catalog.category'),
      cell: (it) => t(`addItem.cat.${it.category}`),
      sort: (it) => it.category,
      csv: (it) => it.category,
    },
    ...(['laundry', 'dry_cleaning', 'ironing'] as const).map((k): Column<AdminCatalogItem> => ({
      key: k,
      header: t(`service.${k}`),
      cell: (it) => (price(it, k) ? rs(price(it, k)!) : <span className="text-muted">—</span>),
      sort: (it) => price(it, k) ?? 0,
      csv: (it) => (price(it, k) ? String(price(it, k)! / 100) : ''),
      align: 'end',
    })),
    {
      key: 'visible',
      header: tw('catalog.visible'),
      cell: (it) => (
        <Toggle
          accessibilityLabel={t('catalog.show', { name: it.name })}
          value={it.visible}
          onChange={(visible) => setVisible.mutate({ itemId: it.id, visible })}
        />
      ),
      csv: (it) => (it.visible ? 'yes' : 'no'),
    },
  ];
  return (
    <AdminPage
      access="catalog"
      title={tw('nav.catalog')}
      subtitle={
        d
          ? tw('catalog.subtitle', {
              items: d.items.length,
              quotes: d.quotes.filter((q) => q.quoted === null).length,
            })
          : undefined
      }
    >
      {!d ? (
        <LoadingBlocks rows={3} height={80} />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <DataTable
            caption={tw('nav.catalog')}
            rows={d.items}
            columns={columns}
            rowKey={(it) => it.id}
            exportName="dhulai-catalog"
            pageSize={12}
          />
          <div className="flex flex-col gap-3.5">
            <AddItemForm />
            <QuotesPanel quotes={d.quotes} />
          </div>
        </div>
      )}
    </AdminPage>
  );
}
