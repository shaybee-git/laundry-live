import { useRiderTasks } from '@dhulai/api-client';
import { EmptyState } from '@dhulai/ui';
import { useTranslations } from 'use-intl';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { NavigationView } from '../components/navigation-view';

/** The Route tab: navigation to the next task in the queue, or nothing to do. */
export function RouteScreen() {
  const t = useTranslations();
  const tasks = useRiderTasks();
  const next = tasks.data?.tasks[0];
  if (next) return <NavigationView taskId={next.id} back={false} />;
  return (
    <Screen back={false} title={t('partner.tabs.route')}>
      {tasks.isError ? (
        <ErrorBlock onRetry={() => void tasks.refetch()} />
      ) : tasks.data ? (
        <EmptyState title={t('partner.tasks.emptyTitle')} body={t('partner.tasks.emptyBody')} />
      ) : (
        <LoadingBlocks rows={2} />
      )}
    </Screen>
  );
}
