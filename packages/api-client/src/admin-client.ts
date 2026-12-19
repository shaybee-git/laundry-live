import {
  API_ROUTES,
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
    },
  };
}
