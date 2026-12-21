import type {
  ConfirmDelivery,
  ConfirmHandover,
  ConfirmPickup,
  CreateRiderApplication,
  CreateUpload,
  EarningsRange,
  FailTask,
  PartnerSignIn,
  PartnerSignUp,
  ResetPassword,
  VendorIssue,
  VendorStage,
  VerifySignUp,
} from '@dhulai/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './keys';
import { useApi } from './provider';

/* ---------- sign-in and registration ---------- */

/** Rider sign-up step 1: emails a code. No SMS is ever sent. */
export function usePartnerSignUp() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: PartnerSignUp) => client.partner.signUp(input) });
}

export function usePartnerResendSignUpCode() {
  const { client } = useApi();
  return useMutation({
    mutationFn: (email: string) => client.partner.resendSignUpCode(email),
  });
}

/** Rider sign-up step 2: the emailed code; the account is created on success. */
export function usePartnerVerifySignUp() {
  const { client } = useApi();
  return useMutation({
    mutationFn: (input: VerifySignUp) => client.partner.verifySignUp(input),
  });
}

/** Email or mobile + password for the chosen role. Never sends a code. */
export function usePartnerSignIn() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: PartnerSignIn) => client.partner.signIn(input) });
}

export function usePartnerForgotPassword() {
  const { client } = useApi();
  return useMutation({ mutationFn: (email: string) => client.partner.forgotPassword(email) });
}

export function usePartnerResetPassword() {
  const { client } = useApi();
  return useMutation({
    mutationFn: (input: ResetPassword) => client.partner.resetPassword(input),
  });
}

/**
 * The signed-in partner. While an application waits for the admin it polls,
 * so approval, decline or ban shows without signing in again (push and
 * sockets replace the polling in Phase 8).
 */
export function usePartnerMe() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.partnerMe,
    queryFn: client.partner.me,
    enabled: signedIn,
    refetchInterval: (query) =>
      query.state.data?.role === 'rider' && query.state.data.status !== 'APPROVED' ? 5_000 : 30_000,
  });
}

export function useSetShift() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (online: boolean) => client.partner.setShift(online),
    onSuccess: (me) => queryClient.setQueryData(queryKeys.partnerMe, me),
  });
}

export function useCreateUpload() {
  const { client } = useApi();
  return useMutation({ mutationFn: (input: CreateUpload) => client.partner.createUpload(input) });
}

export function useApplyAsRider() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRiderApplication) => client.partner.apply(input),
    onSuccess: (me) => queryClient.setQueryData(queryKeys.partnerMe, me),
  });
}

/* ---------- rider ---------- */

export function useRiderTasks() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.riderTasks,
    queryFn: client.rider.tasks,
    enabled: signedIn,
    refetchInterval: 10_000,
  });
}

export function useRiderTask(taskId: string) {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.riderTask(taskId),
    queryFn: () => client.rider.task(taskId),
    enabled: signedIn && taskId.length > 0,
  });
}

export function useRiderEarnings(range: EarningsRange) {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.riderEarnings(range),
    queryFn: () => client.rider.earnings(range),
    enabled: signedIn,
  });
}

export type TaskAction =
  | { kind: 'start'; taskId: string }
  | { kind: 'arrive'; taskId: string }
  | { kind: 'pickup'; taskId: string; input: ConfirmPickup }
  | { kind: 'drop'; taskId: string; input: ConfirmHandover }
  | { kind: 'collect'; taskId: string; input: ConfirmHandover }
  | { kind: 'deliver'; taskId: string; input: ConfirmDelivery }
  | { kind: 'fail'; taskId: string; input: FailTask };

/** Every step on a task; the queue, the task and earnings refresh afterwards. */
export function useTaskAction() {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (action: TaskAction) => {
      const { rider } = client;
      switch (action.kind) {
        case 'start':
          return { task: await rider.start(action.taskId), nextTaskId: null };
        case 'arrive':
          return { task: await rider.arrive(action.taskId), nextTaskId: null };
        case 'pickup':
          return rider.pickup(action.taskId, action.input);
        case 'drop':
          return rider.drop(action.taskId, action.input);
        case 'collect':
          return rider.collect(action.taskId, action.input);
        case 'deliver':
          return rider.deliver(action.taskId, action.input);
        case 'fail':
          return rider.fail(action.taskId, action.input);
      }
    },
    onSuccess: (result) => {
      queryClient.setQueryData(queryKeys.riderTask(result.task.id), result.task);
      void queryClient.invalidateQueries({ queryKey: queryKeys.riderAll });
    },
  });
}

/* ---------- laundry partner ---------- */

export function useVendorOrders() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.vendorOrders,
    queryFn: client.vendor.orders,
    enabled: signedIn,
    refetchInterval: 10_000,
  });
}

export function useVendorOrder(orderId: string) {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.vendorOrder(orderId),
    queryFn: () => client.vendor.order(orderId),
    enabled: signedIn && orderId.length > 0,
  });
}

function useVendorOrderMutation<V>(
  mutationFn: (variables: V) => ReturnType<ReturnType<typeof useApi>['client']['vendor']['order']>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.vendorOrder(order.id), order);
      void queryClient.invalidateQueries({ queryKey: queryKeys.vendorOrders });
    },
  });
}

export function useAdvanceStage() {
  const { client } = useApi();
  return useVendorOrderMutation(({ orderId, to }: { orderId: string; to: VendorStage }) =>
    client.vendor.advance(orderId, to),
  );
}

export function useAddBagPhoto() {
  const { client } = useApi();
  return useVendorOrderMutation(({ orderId, uploadId }: { orderId: string; uploadId: string }) =>
    client.vendor.addPhoto(orderId, uploadId),
  );
}

export function useReportVendorIssue() {
  const { client } = useApi();
  return useMutation({
    mutationFn: ({ orderId, input }: { orderId: string; input: VendorIssue }) =>
      client.vendor.reportIssue(orderId, input),
  });
}

export function useVendorPayouts() {
  const { client, signedIn } = useApi();
  return useQuery({
    queryKey: queryKeys.vendorPayouts,
    queryFn: client.vendor.payouts,
    enabled: signedIn,
  });
}
