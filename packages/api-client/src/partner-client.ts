import {
  API_ROUTES,
  type AdvanceStage,
  type ConfirmDelivery,
  type ConfirmHandover,
  type ConfirmPickup,
  type CreateRiderApplication,
  type CreateUpload,
  type EarningsRange,
  type FailTask,
  IssueReceipt,
  OtpRequested,
  PartnerMe,
  PartnerSession,
  type PartnerSignIn,
  type PartnerSignUp,
  ResetLinkSent,
  type ResetPassword,
  RiderEarnings,
  RiderTaskDetail,
  RiderTaskList,
  TaskResult,
  UploadTicket,
  type VendorIssue,
  VendorOrder,
  VendorOrderList,
  VendorPayouts,
  type VerifySignUp,
  pathOf,
} from '@dhulai/contracts';
import { z } from 'zod';
import type { Requester } from './transport';

/** Partner app endpoints: sign-in, registration, rider tasks and laundry partner orders. */
export function partnerEndpoints(request: Requester) {
  const task = (taskId: string) => ({ taskId });
  const order = (orderId: string) => ({ orderId });
  return {
    partner: {
      signUp: (input: PartnerSignUp) =>
        request(OtpRequested, 'POST', API_ROUTES.partnerSignUp, { body: input }),
      resendSignUpCode: (email: string) =>
        request(OtpRequested, 'POST', API_ROUTES.partnerResendSignUpCode, { body: { email } }),
      verifySignUp: (input: VerifySignUp) =>
        request(PartnerSession, 'POST', API_ROUTES.partnerVerifySignUp, { body: input }),
      signIn: (input: PartnerSignIn) =>
        request(PartnerSession, 'POST', API_ROUTES.partnerSignIn, { body: input }),
      forgotPassword: (email: string) =>
        request(ResetLinkSent, 'POST', API_ROUTES.partnerForgotPassword, { body: { email } }),
      resetPassword: (input: ResetPassword) =>
        request(z.undefined(), 'POST', API_ROUTES.partnerResetPassword, { body: input }),
      me: () => request(PartnerMe, 'GET', API_ROUTES.partnerMe),
      setShift: (online: boolean) =>
        request(PartnerMe, 'PUT', API_ROUTES.partnerShift, { body: { online } }),
      createUpload: (input: CreateUpload) =>
        request(UploadTicket, 'POST', API_ROUTES.uploads, { body: input }),
      apply: (input: CreateRiderApplication) =>
        request(PartnerMe, 'POST', API_ROUTES.riderApplications, { body: input }),
    },
    rider: {
      tasks: () => request(RiderTaskList, 'GET', API_ROUTES.riderTasks),
      task: (taskId: string) =>
        request(RiderTaskDetail, 'GET', pathOf(API_ROUTES.riderTask, task(taskId))),
      start: (taskId: string) =>
        request(RiderTaskDetail, 'POST', pathOf(API_ROUTES.riderTaskStart, task(taskId))),
      arrive: (taskId: string) =>
        request(RiderTaskDetail, 'POST', pathOf(API_ROUTES.riderTaskArrive, task(taskId))),
      pickup: (taskId: string, input: ConfirmPickup) =>
        request(TaskResult, 'POST', pathOf(API_ROUTES.riderTaskPickup, task(taskId)), {
          body: input,
        }),
      drop: (taskId: string, input: ConfirmHandover) =>
        request(TaskResult, 'POST', pathOf(API_ROUTES.riderTaskDrop, task(taskId)), {
          body: input,
        }),
      collect: (taskId: string, input: ConfirmHandover) =>
        request(TaskResult, 'POST', pathOf(API_ROUTES.riderTaskCollect, task(taskId)), {
          body: input,
        }),
      deliver: (taskId: string, input: ConfirmDelivery) =>
        request(TaskResult, 'POST', pathOf(API_ROUTES.riderTaskDeliver, task(taskId)), {
          body: input,
        }),
      fail: (taskId: string, input: FailTask) =>
        request(TaskResult, 'POST', pathOf(API_ROUTES.riderTaskFail, task(taskId)), {
          body: input,
        }),
      earnings: (range: EarningsRange) =>
        request(RiderEarnings, 'GET', API_ROUTES.riderEarnings, { query: { range } }),
    },
    vendor: {
      orders: () => request(VendorOrderList, 'GET', API_ROUTES.vendorOrders),
      order: (orderId: string) =>
        request(VendorOrder, 'GET', pathOf(API_ROUTES.vendorOrder, order(orderId))),
      advance: (orderId: string, to: z.infer<typeof AdvanceStage>['to']) =>
        request(VendorOrder, 'POST', pathOf(API_ROUTES.vendorOrderAdvance, order(orderId)), {
          body: { to },
        }),
      addPhoto: (orderId: string, uploadId: string) =>
        request(VendorOrder, 'POST', pathOf(API_ROUTES.vendorOrderPhotos, order(orderId)), {
          body: { uploadId },
        }),
      reportIssue: (orderId: string, input: VendorIssue) =>
        request(IssueReceipt, 'POST', pathOf(API_ROUTES.vendorOrderIssues, order(orderId)), {
          body: input,
        }),
      payouts: () => request(VendorPayouts, 'GET', API_ROUTES.vendorPayouts),
    },
  };
}
