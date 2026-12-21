import { NavigationView } from '../components/navigation-view';

/** Navigation to one task, opened from the shift home (prototype `r-nav`). */
export function NavigateScreen({ taskId }: { taskId: string }) {
  return <NavigationView taskId={taskId} back />;
}
