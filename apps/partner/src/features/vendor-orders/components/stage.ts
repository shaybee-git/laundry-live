import type { VendorStage } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import type { StatusTone } from '@dhulai/ui';

export const STAGES: readonly VendorStage[] = ['received', 'washing', 'pressing', 'ready'];

export const STAGE_ICON: Readonly<Record<VendorStage, IconName>> = {
  received: 'box',
  washing: 'wash',
  pressing: 'iron',
  ready: 'check',
};

export const STAGE_TONE: Readonly<Record<VendorStage, StatusTone>> = {
  received: 'warning',
  washing: 'info',
  pressing: 'info',
  ready: 'success',
};

/** The list tab an order sits in (prototype `v-home`: New, In process, Ready). */
export type VendorTab = 'new' | 'process' | 'ready';
export const tabOf = (stage: VendorStage): VendorTab =>
  stage === 'received' ? 'new' : stage === 'ready' ? 'ready' : 'process';

/** The stage after this one, or null once ready. */
export function nextStage(stage: VendorStage): VendorStage | null {
  const index = STAGES.indexOf(stage);
  return STAGES[index + 1] ?? null;
}
