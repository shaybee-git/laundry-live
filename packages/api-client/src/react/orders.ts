import type { CreateIssue, CreateRating, OrderDetail } from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { newIdempotencyKey } from '../transport';
import { queryKeys } from './keys';
import { useApi } from './provider';

export function useOrders(state: 'active' | 'past') {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.orders(state),
    queryFn: () => client.orders.list(state),
    enabled: signedIn,
    // Active orders move on their own (ETA, status); keep them fresh.
    refetchInterval: state === 'active' ? 15_000 : false,
  });
}

export function useOrder(orderId: string) {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.order(orderId),
    queryFn: () => client.orders.get(orderId),
    enabled: signedIn && orderId.length > 0,
  });
}

/** Writes a changed order into its detail cache and refreshes the lists. */
function useOrderMutation<V>(mutationFn: (variables: V) => Promise<OrderDetail>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(order.id), order);
      void queryClient.invalidateQueries({ queryKey: queryKeys.allOrders });
    },
  });
}

export function useCancelOrder() {
  const { client } = useApi();
  return useOrderMutation((orderId: string) => client.orders.cancel(orderId));
}

export function useRescheduleOrder() {
  const { client } = useApi();
  return useOrderMutation(
    ({ orderId, day, slotId }: { orderId: string; day: string; slotId: string }) =>
      client.orders.reschedule(orderId, day, slotId),
  );
}

export function useReorder() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => client.orders.reorder(orderId),
    scope: { id: 'basket' },
    onSuccess: (basket) => queryClient.setQueryData(queryKeys.basket, basket),
  });
}

/** Live rider position; refreshed every two seconds while the screen is open. */
export function useTracking(orderId: string) {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.tracking(orderId),
    queryFn: () => client.orders.tracking(orderId),
    enabled: signedIn,
    refetchInterval: (query) => ((query.state.data?.progress ?? 0) >= 1 ? false : 2000),
  });
}

export function useChat(orderId: string) {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.chat(orderId),
    queryFn: () => client.orders.chat(orderId),
    enabled: signedIn,
    refetchInterval: 1500,
  });
}

export function useSendChat(orderId: string) {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => client.orders.sendChat(orderId, text),
    onSuccess: (thread) => queryClient.setQueryData(queryKeys.chat(orderId), thread),
  });
}

export function useReportIssue(orderId: string) {
  const { client } = useApi();
  return useMutation({
    mutationFn: (input: CreateIssue) => client.orders.reportIssue(orderId, input),
  });
}

/** Rating with an optional tip; the tip's key survives retries like a payment. */
export function useRateOrder(orderId: string) {
  const { client } = useApi();
  const queryClient = useQueryClient();
  const key = useRef(newIdempotencyKey());
  return useMutation({
    mutationFn: (input: CreateRating) => client.orders.rate(orderId, input, key.current),
    onSuccess: (order) => {
      key.current = newIdempotencyKey();
      queryClient.setQueryData(queryKeys.order(order.id), order);
      void queryClient.invalidateQueries({ queryKey: queryKeys.allOrders });
    },
  });
}
