import type { BlockCustomer, CreatePromotion } from '@dhulai/contracts';
import { useAdminMutation, useAdminQuery } from './admin';
import { queryKeys } from './keys';
import { useApi } from './provider';

/* Hooks for the admin web pages the Admin app does not have. */

export function useAdminCustomers() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminCustomers, client.admin.customers);
}

export function useBlockCustomer() {
  const { client } = useApi();
  return useAdminMutation(
    ({ customerId, input }: { customerId: string; input: BlockCustomer }) =>
      client.admin.blockCustomer(customerId, input),
    [[...queryKeys.adminCustomers], [...queryKeys.adminAudit]],
  );
}

export function useAdminPromotions() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminPromotions, client.admin.promotions);
}

export function useCreatePromotion() {
  const { client } = useApi();
  return useAdminMutation(
    (input: CreatePromotion) => client.admin.createPromotion(input),
    [[...queryKeys.adminPromotions], [...queryKeys.adminAudit]],
  );
}

export function useSetPromotionActive() {
  const { client } = useApi();
  return useAdminMutation(
    ({ promotionId, active }: { promotionId: string; active: boolean }) =>
      client.admin.setPromotionActive(promotionId, active),
    [[...queryKeys.adminPromotions], [...queryKeys.adminAudit]],
  );
}

export function useAdminPartners() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminPartners, client.admin.partners, 15_000);
}

export function useAdminLedger() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminLedger, client.admin.ledger);
}

export function useAdminAudit() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminAudit, client.admin.audit);
}
