'use client';

import { Button, Icon } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';
import { downloadCsv, toCsv } from '../lib/csv';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable. */
  sort?: (row: T) => number | string;
  /** Plain text for CSV export; columns without it are left out. */
  csv?: (row: T) => string;
  align?: 'start' | 'end';
}

type Sort = { key: string; dir: 1 | -1 } | null;

/**
 * Admin table (prototype tables: 12 px muted header, hairline rows) with
 * sorting, pagination and CSV export of every row that matches the filters.
 */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  caption,
  exportName,
  pageSize = 10,
  selected,
  onRowClick,
  toolbar,
}: {
  rows: readonly T[];
  columns: readonly Column<T>[];
  rowKey: (row: T) => string;
  caption: string;
  exportName?: string;
  pageSize?: number;
  selected?: string | null;
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
}) {
  const t = useTranslations('web.admin.table');
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(0);

  const sorter = columns.find((c) => c.key === sort?.key)?.sort;
  const sorted =
    sort && sorter
      ? [...rows].sort((a, b) => {
          const x = sorter(a);
          const y = sorter(b);
          return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
        })
      : rows;
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  const shown = sorted.slice(current * pageSize, current * pageSize + pageSize);

  const toggle = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null));

  const exportCsv = () => {
    const cols = columns.filter((c) => c.csv);
    downloadCsv(
      `${exportName ?? 'export'}.csv`,
      toCsv(
        cols.map((c) => c.header),
        sorted.map((r) => cols.map((c) => c.csv!(r))),
      ),
    );
  };

  return (
    <div className="glass-card flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-rim bg-card">
      {toolbar || exportName ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rim px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          {exportName ? (
            <Button
              title={t('export')}
              icon="copy"
              variant="ghost"
              small
              onPress={exportCsv}
              disabled={rows.length === 0}
            />
          ) : null}
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[14px]">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => {
                const dir = sort?.key === c.key ? sort.dir : 0;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      dir === 1
                        ? 'ascending'
                        : dir === -1
                          ? 'descending'
                          : c.sort
                            ? 'none'
                            : undefined
                    }
                    className={`border-b border-rim px-4 py-3 text-[12px] font-semibold whitespace-nowrap text-muted ${c.align === 'end' ? 'text-end' : 'text-start'}`}
                  >
                    {c.sort ? (
                      <button
                        type="button"
                        onClick={() => toggle(c.key)}
                        aria-label={t('sortBy', { column: c.header })}
                        className="inline-flex min-h-8 items-center gap-1 hover:text-ink"
                      >
                        {c.header}
                        <span
                          className={dir === 0 ? 'opacity-30' : ''}
                          style={{ transform: dir === -1 ? 'rotate(180deg)' : undefined }}
                        >
                          <Icon name="down" size={14} />
                        </span>
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => {
              const id = rowKey(row);
              return (
                <tr
                  key={id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`${onRowClick ? 'cursor-pointer hover:bg-soft' : ''} ${selected === id ? 'bg-tint-1' : ''}`}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={`border-b border-rim px-4 py-3 align-middle text-ink ${c.align === 'end' ? 'text-end tabular-nums' : ''}`}
                    >
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
            {shown.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-muted">
                  {t('empty')}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {sorted.length > pageSize ? (
        <div className="flex items-center justify-end gap-2 px-4 py-2 text-caption text-muted">
          <span>
            {t('rows', {
              from: current * pageSize + 1,
              to: Math.min(sorted.length, (current + 1) * pageSize),
              total: sorted.length,
            })}
          </span>
          <Button
            title={t('previous')}
            icon="back"
            variant="ghost"
            small
            disabled={current === 0}
            onPress={() => setPage(current - 1)}
          />
          <Button
            title={t('next')}
            trailingIcon="chev"
            variant="ghost"
            small
            disabled={current >= pages - 1}
            onPress={() => setPage(current + 1)}
          />
        </div>
      ) : null}
    </div>
  );
}
