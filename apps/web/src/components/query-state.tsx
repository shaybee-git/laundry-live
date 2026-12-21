'use client';

import { Button, Skeleton, Text } from '@dhulai/ui-web';
import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

export function LoadingBlocks({ rows = 3, height = 72 }: { rows?: number; height?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={height} radius={22} />
      ))}
    </div>
  );
}

export function ErrorBlock({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations();
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-3xl border border-rim bg-card p-5"
    >
      <Text variant="label">{t('app.errorTitle')}</Text>
      <Text tone="muted">{t('app.errorBody')}</Text>
      <Button small variant="secondary" title={t('common.retry')} onPress={onRetry} />
    </div>
  );
}

/** Loading, error and data for one query, the same way on every page. */
export function QueryState<T>({
  query,
  rows,
  children,
}: {
  query: UseQueryResult<T>;
  rows?: number;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  if (query.isError) return <ErrorBlock onRetry={() => void query.refetch()} />;
  return <LoadingBlocks rows={rows} />;
}
