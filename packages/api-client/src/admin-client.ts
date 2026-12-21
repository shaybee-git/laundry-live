import {
  API_ROUTES,
  AdminAuditLog,
  AdminUser,
  AdminUserList,
  type InviteAdmin,
  type UpdateAdmin,
  AdminCustomerList,
  AdminCustomerRow,
  AdminLedger,
  AdminPartnerList,
  AdminPromotion,
  AdminPromotionList,
  type BlockCustomer,
  type CreatePromotion,
  AdminCatalog,
  AdminCatalogItem,
  AdminDashboard,
  AdminFinance,
  AdminInsights,
  AdminMe,
  AdminOrderList,
  AdminOrderRow,
  AdminRiderDetail,
  AdminRiderList,
  AdminSession,
  AdminSettings,
  AutoAssignResult,
  type AdminOrderFilter,
  type AdminRiderTab,
  type CreateCatalogItem,
  CustomQuoteRequest,
  Dispatch,
  type InsightsRange,
  OtpRequested,
  type RiderDecision,
  type UpdateSettings,
  pathOf,
} from '@dhulai/contracts';
import { z } from 'zod';
import type { Requester } from './transport';

/** Admin app endpoints. Every one is role- and permission-checked on the server. */
export function adminEndpoints(request: Requester) {
  return {
    admin: {
      requestOtp: (email: string) =>
        request(OtpRequested, 'POST', API_ROUTES.adminRequestOtp, { body: { email } }),
      verifyOtp: (email: string, code: string) =>
        request(AdminSession, 'POST', API_ROUTES.adminVerifyOtp, { body: { email, code } }),
      me: () => request(AdminMe, 'GET', API_ROUTES.adminMe),
      dashboard: () => request(AdminDashboard, 'GET', API_ROUTES.adminDashboard),
      insights: (range: InsightsRange) =>
        request(AdminInsights, 'GET', API_ROUTES.adminInsights, { query: { range } }),
      orders: (filter: AdminOrderFilter) =>
        request(AdminOrderList, 'GET', API_ROUTES.adminOrders, { query: { filter } }),
      autoAssign: (idempotencyKey: string) =>
        request(AutoAssignResult, 'POST', API_ROUTES.adminAutoAssign, { idempotencyKey }),
      dispatch: (orderId: string) =>
        request(Dispatch, 'GET', pathOf(API_ROUTES.adminDispatch, { orderId })),
      assign: (orderId: string, riderId: string) =>
        request(AdminOrderRow, 'POST', pathOf(API_ROUTES.adminAssign, { orderId }), {
          body: { riderId },
        }),
      riders: (tab: AdminRiderTab) =>
        request(AdminRiderList, 'GET', API_ROUTES.adminRiders, { query: { tab } }),
      rider: (riderId: string) =>
        request(AdminRiderDetail, 'GET', pathOf(API_ROUTES.adminRider, { riderId })),
      decide: (riderId: string, decision: RiderDecision) =>
        request(AdminRiderDetail, 'POST', pathOf(API_ROUTES.adminRiderDecision, { riderId }), {
          body: decision,
        }),
      catalog: () => request(AdminCatalog, 'GET', API_ROUTES.adminCatalog),
      addItem: (input: CreateCatalogItem) =>
        request(AdminCatalogItem, 'POST', API_ROUTES.adminCatalogItems, { body: input }),
      setItemVisible: (itemId: string, visible: boolean) =>
        request(AdminCatalogItem, 'PATCH', pathOf(API_ROUTES.adminCatalogItem, { itemId }), {
          body: { visible },
        }),
      sendQuote: (quoteId: string, price: number) =>
        request(CustomQuoteRequest, 'POST', pathOf(API_ROUTES.adminQuote, { quoteId }), {
          body: { price },
        }),
      finance: () => request(AdminFinance, 'GET', API_ROUTES.adminFinance),
      markCashDeposited: (riderId: string, idempotencyKey: string) =>
        request(AdminFinance, 'POST', API_ROUTES.adminCashDeposits, {
          body: { riderId },
          idempotencyKey,
        }),
      settings: () => request(AdminSettings, 'GET', API_ROUTES.adminSettings),
      saveSettings: (input: UpdateSettings) =>
        request(AdminSettings, 'PUT', API_ROUTES.adminSettings, { body: input }),
      // Admin web pages
      customers: () => request(AdminCustomerList, 'GET', API_ROUTES.adminCustomers),
      blockCustomer: (customerId: string, input: BlockCustomer) =>
        request(AdminCustomerRow, 'POST', pathOf(API_ROUTES.adminCustomerBlock, { customerId }), {
          body: input,
        }),
      promotions: () => request(AdminPromotionList, 'GET', API_ROUTES.adminPromotions),
      createPromotion: (input: CreatePromotion) =>
        request(AdminPromotion, 'POST', API_ROUTES.adminPromotions, { body: input }),
      setPromotionActive: (promotionId: string, active: boolean) =>
        request(AdminPromotion, 'PATCH', pathOf(API_ROUTES.adminPromotion, { promotionId }), {
          body: { active },
        }),
      partners: () => request(AdminPartnerList, 'GET', API_ROUTES.adminPartners),
      ledger: () => request(AdminLedger, 'GET', API_ROUTES.adminLedger),
      audit: () => request(AdminAuditLog, 'GET', API_ROUTES.adminAudit),
      admins: () => request(AdminUserList, 'GET', API_ROUTES.adminUsers),
      inviteAdmin: (input: InviteAdmin) =>
        request(AdminUser, 'POST', API_ROUTES.adminUsers, { body: input }),
      updateAdmin: (adminId: string, input: UpdateAdmin) =>
        request(AdminUser, 'PATCH', pathOf(API_ROUTES.adminUser, { adminId }), { body: input }),
      removeAdmin: (adminId: string) =>
        request(z.undefined(), 'DELETE', pathOf(API_ROUTES.adminUser, { adminId })),
    },
  };
}
