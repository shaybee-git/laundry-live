import type { GeoPoint, SaveAddress } from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './keys';
import { useApi } from './provider';

export function useSlots() {
  const { client } = useApi();
  return useQuery({
    queryKey: queryKeys.slots,
    queryFn: client.slots.get,
    refetchInterval: 60_000,
  });
}

export function useAddresses() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.addresses,
    queryFn: client.addresses.list,
    enabled: signedIn,
  });
}

export function useSaveAddress() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveAddress) => client.addresses.save(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.addresses }),
  });
}

/** What is at the map's centre pin, and whether we serve it. */
export function usePlaceLookup(point: GeoPoint | null) {
  const { client } = useApi();
  return useQuery({
    queryKey: queryKeys.placeLookup(point?.lat ?? 0, point?.lng ?? 0),
    queryFn: () => client.addresses.lookup(point ?? { lat: 0, lng: 0 }),
    enabled: point !== null,
    placeholderData: (previous) => previous,
  });
}

export function usePlaceSearch(q: string) {
  const { client } = useApi();
  const query = q.trim();
  return useQuery({
    queryKey: queryKeys.placeSearch(query),
    queryFn: () => client.addresses.search(query),
    enabled: query.length >= 2,
    placeholderData: (previous) => previous,
  });
}

export function usePaymentMethods() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.paymentMethods,
    queryFn: client.payments.list,
    enabled: signedIn,
  });
}

export function useSaveCard() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ gatewayToken, save }: { gatewayToken: string; save: boolean }) =>
      client.payments.saveCard(gatewayToken, save),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.paymentMethods }),
  });
}
