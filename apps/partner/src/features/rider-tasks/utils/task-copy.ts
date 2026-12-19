import type { RiderTask, TaskKind } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import type { Href } from 'expo-router';
import { ROUTES } from '@/constants/routes';

/** Queue icon per task (prototype `r-home`: box for pickups, home for deliveries). */
export const TASK_ICON: Readonly<Record<TaskKind, IconName>> = {
  pickup: 'box',
  drop: 'store',
  collect: 'store',
  deliver: 'home',
};

/** The screen a rider lands on after sliding "arrived". */
export function stepRoute(task: Pick<RiderTask, 'id' | 'kind'>): Href {
  switch (task.kind) {
    case 'pickup':
      return ROUTES.pickup(task.id);
    case 'deliver':
      return ROUTES.deliver(task.id);
    case 'drop':
    case 'collect':
      return ROUTES.handover(task.id);
  }
}

/** Where a tap on a task goes: straight to the step once arrived, else navigation. */
export function taskRoute(task: Pick<RiderTask, 'id' | 'kind' | 'arrived'>): Href {
  return task.arrived ? stepRoute(task) : ROUTES.navigate(task.id);
}
