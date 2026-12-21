import type {
  CareProfile,
  ResetPassword,
  SignIn,
  SignUp,
  UpdateMe,
  VerifySignUp,
} from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { newIdempotencyKey } from '../transport';
import { queryKeys } from './keys';
import { useApi } from './provider';

/** Sign-up step 1: emails a code. No SMS is ever sent. */
export function useSignUp() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: SignUp) => client.auth.signUp(input) });
}

export function useResendSignUpCode() {
  const { client } = useApi();
  return useMutation({ mutationFn: (email: string) => client.auth.resendSignUpCode(email) });
}

/** Sign-up step 2: the emailed code; the account is created on success. */
export function useVerifySignUp() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: VerifySignUp) => client.auth.verifySignUp(input) });
}

/** Email or mobile + password. Never sends a code. */
export function useSignIn() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: SignIn) => client.auth.signIn(input) });
}

export function useForgotPassword() {
  const { client } = useApi();
  return useMutation({ mutationFn: (email: string) => client.auth.forgotPassword(email) });
}

export function useResetPassword() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: ResetPassword) => client.auth.resetPassword(input) });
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
