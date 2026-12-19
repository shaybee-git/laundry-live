import { Button, EmptyState, Skeleton } from '@dhulai/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';

/** Skeleton rows while loading (prototype loading state). */
export function LoadingBlocks({ rows = 3, height = 76 }: { rows?: number; height?: number }) {
  return (
    <View style={styles.blocks} accessibilityLabel="Loading" accessible>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={height} radius={24} />
      ))}
    </View>
  );
}

export function ErrorBlock({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations();
  return (
    <View style={styles.error}>
      <EmptyState title={t('app.errorTitle')} body={t('app.errorBody')} />
      <Button title={t('common.retry')} variant="secondary" onPress={onRetry} />
    </View>
  );
}

/** Renders loading, error or the data of one query. */
export function QueryState<T>({
  query,
  rows,
  children,
}: {
  query: UseQueryResult<T>;
  rows?: number;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isError) return <ErrorBlock onRetry={() => void query.refetch()} />;
  return <LoadingBlocks rows={rows} />;
}

const styles = StyleSheet.create({
  blocks: { gap: 12 },
  error: { gap: 12, alignItems: 'center' },
});
