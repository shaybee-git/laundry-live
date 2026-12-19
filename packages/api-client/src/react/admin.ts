import type {
  AdminOrderFilter,
  AdminRiderTab,
  CreateCatalogItem,
  InsightsRange,
  RiderDecision,
  UpdateSettings,
} from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { newIdempotencyKey } from '../transport';
import { queryKeys } from './keys';
import { useApi } from './provider';

export function useAdminRequestOtp() {
  const { client } = useApi();
  return useMutation({ mutationFn: (email: string) => client.admin.requestOtp(email) });
}

export function useAdminVerifyOtp() {
  const { client } = useApi();
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) =>
      client.admin.verifyOtp(email, code),
  });
}

/** Shorthand for the admin's read queries: enabled once signed in, polled when live. */
export function useAdminQuery<T>(
  key: readonly unknown[],
  fn: () => Promise<T>,
  refetchInterval?: number,
) {
  const { signedIn } = useApi();
  return useQuery({ queryKey: key, queryFn: fn, enabled: signedIn, refetchInterval });
}

export function useAdminMe() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminMe, client.admin.me);
}

export function useAdminDashboard() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminDashboard, client.admin.dashboard, 15_000);
}

export function useAdminInsights(range: InsightsRange) {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminInsights(range), () => client.admin.insights(range));
}

export function useAdminOrders(filter: AdminOrderFilter) {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminOrders(filter), () => client.admin.orders(filter), 15_000);
}

export function useDispatch(orderId: string) {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminDispatch(orderId), () => client.admin.dispatch(orderId));
}

export function useAdminRiders(tab: AdminRiderTab) {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminRiders(tab), () => client.admin.riders(tab), 15_000);
}

export function useAdminRider(riderId: string) {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminRider(riderId), () => client.admin.rider(riderId));
}

export function useAdminCatalog() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminCatalog, client.admin.catalog, 15_000);
}

export function useAdminFinance() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminFinance, client.admin.finance);
}

export function useAdminSettings() {
  const { client } = useApi();
  return useAdminQuery(queryKeys.adminSettings, client.admin.settings);
}

/** A mutation that refreshes the admin screens it touches. */
export function useAdminMutation<V, R>(
  mutationFn: (variables: V) => Promise<R>,
  refresh: readonly unknown[][],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      for (const queryKey of refresh) void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useAutoAssign() {
  const { client } = useApi();
  const key = useRef(newIdempotencyKey());
  return useAdminMutation(async () => {
    const result = await client.admin.autoAssign(key.current);
    key.current = newIdempotencyKey();
    return result;
  }, [[...queryKeys.adminAll]]);
}

export function useAssignRider() {
  const { client } = useApi();
  return useAdminMutation(
    ({ orderId, riderId }: { orderId: string; riderId: string }) =>
      client.admin.assign(orderId, riderId),
    [[...queryKeys.adminAll]],
  );
}

export function useRiderDecision() {
  const { client } = useApi();
  return useAdminMutation(
    ({ riderId, decision }: { riderId: string; decision: RiderDecision }) =>
      client.admin.decide(riderId, decision),
    [[...queryKeys.adminAll]],
  );
}

export function useAddCatalogItem() {
  const { client } = useApi();
  return useAdminMutation(
    (input: CreateCatalogItem) => client.admin.addItem(input),
    [[...queryKeys.adminCatalog]],
  );
}

export function useSetItemVisible() {
  const { client } = useApi();
  return useAdminMutation(
    ({ itemId, visible }: { itemId: string; visible: boolean }) =>
      client.admin.setItemVisible(itemId, visible),
    [[...queryKeys.adminCatalog]],
  );
}

export function useSendQuote() {
  const { client } = useApi();
  return useAdminMutation(
    ({ quoteId, price }: { quoteId: string; price: number }) =>
      client.admin.sendQuote(quoteId, price),
    [[...queryKeys.adminCatalog]],
  );
}

export function useMarkCashDeposited() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  const key = useRef(newIdempotencyKey());
  return useMutation({
    mutationFn: (riderId: string) => client.admin.markCashDeposited(riderId, key.current),
    onSuccess: (finance) => {
      key.current = newIdempotencyKey();
      queryClient.setQueryData(queryKeys.adminFinance, finance);
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminLedger });
    },
  });
}

export function useSaveSettings() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateSettings) => client.admin.saveSettings(input),
    onSuccess: (settings) => queryClient.setQueryData(queryKeys.adminSettings, settings),
  });
}
