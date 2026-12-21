import { useRiderTask } from '@dhulai/api-client';
import type { RiderTaskDetail } from '@dhulai/contracts';
import { type ReactNode } from 'react';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';

/** Loads one task; shows the standard screen with skeletons or a retry until it arrives. */
export function TaskGate({
  taskId,
  children,
}: {
  taskId: string;
  children: (task: RiderTaskDetail) => ReactNode;
}) {
  const query = useRiderTask(taskId);
  if (query.data) return <>{children(query.data)}</>;
  return (
    <Screen title="">
      {query.isError ? (
        <ErrorBlock onRetry={() => void query.refetch()} />
      ) : (
        <LoadingBlocks rows={4} />
      )}
    </Screen>
  );
}
