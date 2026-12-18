import type { Basket, CreateCustomPiece, ServiceKey, UpdateBasket } from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { newIdempotencyKey } from '../transport';
import { queryKeys } from './keys';
import { useApi } from './provider';

/** Basket edits run one after another, so quick taps never land out of order. */
const BASKET_SCOPE = { id: 'basket' };

export function useBasket(options: { pollWhileQuoting?: boolean } = {}) {
  const { client } = useApi();
  return useQuery({
    queryKey: queryKeys.basket,
    queryFn: client.basket.get,
    // While a custom piece waits for its quote, check every few seconds.
    refetchInterval: (query) =>
      options.pollWhileQuoting &&
      query.state.data?.lines.some((l) => l.custom?.status === 'QUOTE_PENDING')
        ? 4000
        : false,
  });
}

/** Writes the server's basket into the cache after any basket mutation. */
function useBasketMutation<V>(mutationFn: (variables: V) => Promise<Basket>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    scope: BASKET_SCOPE,
    onSuccess: (basket) => {
      queryClient.setQueryData(queryKeys.basket, basket);
      void queryClient.invalidateQueries({ queryKey: queryKeys.promos });
    },
  });
}

export interface SetItemVariables {
  itemId: string;
  service: ServiceKey;
  quantity: number;
}

/** Sets a catalog item's quantity. The count updates at once; totals come from the server. */
export function useSetBasketItem() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: SetItemVariables) => client.basket.setItem(variables),
    scope: BASKET_SCOPE,
    onMutate: async ({ itemId, service, quantity }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.basket });
      const previous = queryClient.getQueryData<Basket>(queryKeys.basket);
      if (previous) {
        const lines = previous.lines
          .map((line) =>
            line.itemId === itemId && line.service === service ? { ...line, quantity } : line,
          )
          .filter((line) => line.quantity > 0);
        queryClient.setQueryData<Basket>(queryKeys.basket, { ...previous, lines });
      }
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.basket, context.previous);
    },
    onSuccess: (basket) => {
      queryClient.setQueryData(queryKeys.basket, basket);
      void queryClient.invalidateQueries({ queryKey: queryKeys.promos });
    },
  });
}

export function useSetLineQuantity() {
  const { client } = useApi();
  return useBasketMutation(({ lineId, quantity }: { lineId: string; quantity: number }) =>
    client.basket.setLineQuantity(lineId, quantity),
  );
}

export function useAddCustomPiece() {
  const { client } = useApi();
  return useBasketMutation((input: CreateCustomPiece) => client.basket.addCustomPiece(input));
}

export function useRespondToQuote() {
  const { client } = useApi();
  return useBasketMutation(({ lineId, accept }: { lineId: string; accept: boolean }) =>
    client.basket.respondToQuote(lineId, accept),
  );
}

export function useUpdateBasket() {
  const { client } = useApi();
  return useBasketMutation((input: UpdateBasket) => client.basket.update(input));
}

export function usePromos() {
  const { client } = useApi();
  return useQuery({ queryKey: queryKeys.promos, queryFn: client.basket.promos });
}

/**
 * Pays for the basket. The idempotency key is kept until a payment succeeds,
 * so a retry after a failure or a double tap can never charge twice.
 */
export function useCheckout() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  const key = useRef(newIdempotencyKey());
  const mutation = useMutation({
    mutationFn: (paymentMethodId: string) => client.basket.checkout(paymentMethodId, key.current),
    scope: BASKET_SCOPE,
    onSuccess: (order) => {
      key.current = newIdempotencyKey();
      queryClient.setQueryData(queryKeys.order(order.id), order);
      void queryClient.invalidateQueries({ queryKey: queryKeys.basket });
      void queryClient.invalidateQueries({ queryKey: queryKeys.allOrders });
      void queryClient.invalidateQueries({ queryKey: queryKeys.wallet });
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
  return mutation;
}
