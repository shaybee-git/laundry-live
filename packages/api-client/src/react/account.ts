import type { CareProfile, UpdateMe } from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { newIdempotencyKey } from '../transport';
import { queryKeys } from './keys';
import { useApi } from './provider';

export function useRequestOtp() {
  const { client } = useApi();
  return useMutation({ mutationFn: (phone: string) => client.auth.requestOtp(phone) });
}

export function useVerifyOtp() {
  const { client } = useApi();
  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      client.auth.verifyOtp(phone, code),
  });
}

export function useMe() {
  const { client, signedIn } = useApi();
  return useQuery({ queryKey: queryKeys.me, queryFn: client.me.get, enabled: signedIn });
}

export function useUpdateMe() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateMe) => client.me.update(input),
    onSuccess: (me) => queryClient.setQueryData(queryKeys.me, me),
  });
}

export function useCareProfile() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.careProfile,
    queryFn: client.me.careProfile,
    enabled: signedIn,
  });
}

export function useSaveCareProfile() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CareProfile) => client.me.saveCareProfile(input),
    onSuccess: (care) => queryClient.setQueryData(queryKeys.careProfile, care),
  });
}

export function useWallet() {
  const { client, signedIn } = useApi();
  return useQuery({ queryKey: queryKeys.wallet, queryFn: client.me.wallet, enabled: signedIn });
}

export function useTopUp() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  const key = useRef(newIdempotencyKey());
  return useMutation({
    mutationFn: ({ amount, paymentMethodId }: { amount: number; paymentMethodId: string }) =>
      client.me.topUp(amount, paymentMethodId, key.current),
    onSuccess: (wallet) => {
      key.current = newIdempotencyKey();
      queryClient.setQueryData(queryKeys.wallet, wallet);
    },
  });
}

export function useSetAutoTopUp() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => client.me.setAutoTopUp(enabled),
    onSuccess: (wallet) => queryClient.setQueryData(queryKeys.wallet, wallet),
  });
}

export function useClub() {
  const { client, signedIn } = useApi();
  return useQuery({ queryKey: queryKeys.club, queryFn: client.me.club, enabled: signedIn });
}

export function useJoinClub() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  const key = useRef(newIdempotencyKey());
  return useMutation({
    mutationFn: ({ planId, paymentMethodId }: { planId: string; paymentMethodId: string }) =>
      client.me.joinClub(planId, paymentMethodId, key.current),
    onSuccess: (club) => {
      key.current = newIdempotencyKey();
      queryClient.setQueryData(queryKeys.club, club);
    },
  });
}

export function useNotifications() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: client.me.notifications,
    enabled: signedIn,
    refetchInterval: 30_000,
  });
}

export function useMarkAllRead() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: client.me.markAllRead,
    onSuccess: (list) => queryClient.setQueryData(queryKeys.notifications, list),
  });
}
