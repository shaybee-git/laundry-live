'use client';

import { useAdminAudit } from '@dhulai/api-client';
import type { AdminAuditEntry } from '@dhulai/contracts';
import { EmptyState } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { LoadingBlocks } from '@/components/query-state';
import { date, time } from '@/lib/format';
import { AdminPage } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';

const detail = (a: AdminAuditEntry) =>
  a.before || a.after ? `${a.before || '—'} → ${a.after || '—'}` : '';

/** Audit log (main admins only): append-only, newest first. */
export function AuditScreen() {
  const t = useTranslations('web.admin.audit');
  const tw = useTranslations('web.admin');
  const audit = useAdminAudit();
  const items = audit.data?.items ?? [];
  const columns: Column<AdminAuditEntry>[] = [
    {
      key: 'at',
      header: t('when'),
      cell: (a) => `${date(a.at)} · ${time(a.at)}`,
      sort: (a) => a.at,
      csv: (a) => a.at,
    },
    {
      key: 'who',
      header: t('who'),
      cell: (a) => a.adminName,
      sort: (a) => a.adminName,
      csv: (a) => a.adminName,
    },
    {
      key: 'action',
      header: t('action'),
      cell: (a) => <b>{a.action}</b>,
      sort: (a) => a.action,
      csv: (a) => a.action,
    },
    {
      key: 'target',
      header: t('target'),
      cell: (a) => a.target,
      sort: (a) => a.target,
      csv: (a) => a.target,
    },
    { key: 'detail', header: t('detail'), cell: detail, csv: detail },
  ];
  return (
    <AdminPage access="main" title={tw('nav.audit')} subtitle={t('subtitle')}>
      {!audit.data ? (
        <LoadingBlocks rows={5} height={48} />
      ) : items.length === 0 ? (
        <EmptyState title={t('empty')} />
      ) : (
        <DataTable
          caption={tw('nav.audit')}
          rows={items}
          columns={columns}
          rowKey={(a) => a.id}
          exportName="dhulai-audit"
        />
      )}
    </AdminPage>
  );
}
