/**
 * Every /v1 path the apps call, as `:param` patterns. The API
 * controllers, the mock handlers and the client all read this one list, so
 * a path cannot drift between them.
 */
export const API_ROUTES = {
  // Email + password; an emailed code only at sign-up (no SMS anywhere)
  signUp: '/v1/auth/sign-up',
  verifySignUp: '/v1/auth/sign-up/verify',
  resendSignUpCode: '/v1/auth/sign-up/resend',
  signIn: '/v1/auth/sign-in',
  forgotPassword: '/v1/auth/password/forgot',
  resetPassword: '/v1/auth/password/reset',
  signOut: '/v1/auth/sign-out',

  me: '/v1/me',
  careProfile: '/v1/me/care-profile',
  wallet: '/v1/me/wallet',
  walletTopUp: '/v1/me/wallet/top-ups',
  walletAutoTopUp: '/v1/me/wallet/auto-top-up',
  club: '/v1/club',
  joinClub: '/v1/club/memberships',

  catalog: '/v1/catalog',
  customPieceRange: '/v1/catalog/custom-pieces/price-range',

  basket: '/v1/basket',
  basketItems: '/v1/basket/items',
  basketLine: '/v1/basket/lines/:lineId',
  basketCustomPieces: '/v1/basket/custom-pieces',
  basketLineQuote: '/v1/basket/lines/:lineId/quote',
  promos: '/v1/basket/promos',
  checkout: '/v1/basket/checkout',

  slots: '/v1/slots',
  addresses: '/v1/addresses',
  placeLookup: '/v1/places/lookup',
  placeSearch: '/v1/places/search',
  paymentMethods: '/v1/payment-methods',
  cards: '/v1/payment-methods/cards',

  orders: '/v1/orders',
  order: '/v1/orders/:orderId',
  reorder: '/v1/orders/:orderId/reorder',
  cancelOrder: '/v1/orders/:orderId/cancel',
  rescheduleOrder: '/v1/orders/:orderId/reschedule',
  tracking: '/v1/orders/:orderId/tracking',
  chat: '/v1/orders/:orderId/chat',
  issues: '/v1/orders/:orderId/issues',
  rating: '/v1/orders/:orderId/rating',

  notifications: '/v1/notifications',
  notificationsRead: '/v1/notifications/read',
  faqs: '/v1/help/faqs',

  // Partner app (riders and laundry partners)
  partnerSignUp: '/v1/partner/auth/sign-up',
  partnerVerifySignUp: '/v1/partner/auth/sign-up/verify',
  partnerResendSignUpCode: '/v1/partner/auth/sign-up/resend',
  partnerSignIn: '/v1/partner/auth/sign-in',
  partnerForgotPassword: '/v1/partner/auth/password/forgot',
  partnerResetPassword: '/v1/partner/auth/password/reset',
  partnerMe: '/v1/partner/me',
  partnerShift: '/v1/partner/shift',
  uploads: '/v1/uploads',
  riderApplications: '/v1/rider/applications',
  riderTasks: '/v1/rider/tasks',
  riderTask: '/v1/rider/tasks/:taskId',
  riderTaskStart: '/v1/rider/tasks/:taskId/start',
  riderTaskArrive: '/v1/rider/tasks/:taskId/arrive',
  riderTaskPickup: '/v1/rider/tasks/:taskId/pickup',
  riderTaskDrop: '/v1/rider/tasks/:taskId/drop',
  riderTaskCollect: '/v1/rider/tasks/:taskId/collect',
  riderTaskDeliver: '/v1/rider/tasks/:taskId/deliver',
  riderTaskFail: '/v1/rider/tasks/:taskId/fail',
  riderEarnings: '/v1/rider/earnings',
  vendorOrders: '/v1/vendor/orders',
  vendorOrder: '/v1/vendor/orders/:orderId',
  vendorOrderAdvance: '/v1/vendor/orders/:orderId/advance',
  vendorOrderPhotos: '/v1/vendor/orders/:orderId/photos',
  vendorOrderIssues: '/v1/vendor/orders/:orderId/issues',
  vendorPayouts: '/v1/vendor/payouts',

  // Admin app
  adminRequestOtp: '/v1/admin/auth/otp/request',
  adminVerifyOtp: '/v1/admin/auth/otp/verify',
  adminMe: '/v1/admin/me',
  adminDashboard: '/v1/admin/dashboard',
  adminInsights: '/v1/admin/insights',
  adminOrders: '/v1/admin/orders',
  adminAutoAssign: '/v1/admin/orders/auto-assign',
  adminDispatch: '/v1/admin/orders/:orderId/dispatch',
  adminAssign: '/v1/admin/orders/:orderId/assign',
  adminRiders: '/v1/admin/riders',
  adminRider: '/v1/admin/riders/:riderId',
  adminRiderDecision: '/v1/admin/riders/:riderId/decision',
  adminCatalog: '/v1/admin/catalog',
  adminCatalogItems: '/v1/admin/catalog/items',
  adminCatalogItem: '/v1/admin/catalog/items/:itemId',
  adminQuote: '/v1/admin/quotes/:quoteId',
  adminFinance: '/v1/admin/finance',
  adminCashDeposits: '/v1/admin/finance/cash-deposits',
  adminSettings: '/v1/admin/settings',

  // Admin web (pages the Admin app does not have)
  adminCustomers: '/v1/admin/customers',
  adminCustomerBlock: '/v1/admin/customers/:customerId/block',
  adminPromotions: '/v1/admin/promotions',
  adminPromotion: '/v1/admin/promotions/:promotionId',
  adminPartners: '/v1/admin/partners',
  adminLedger: '/v1/admin/finance/ledger',
  adminAudit: '/v1/admin/audit',
  adminUsers: '/v1/admin/admins',
  adminUser: '/v1/admin/admins/:adminId',
} as const;

export type ApiRoute = (typeof API_ROUTES)[keyof typeof API_ROUTES];

type ParamsOf<P extends string> = P extends `${string}:${infer Name}/${infer Rest}`
  ? Name | ParamsOf<`/${Rest}`>
  : P extends `${string}:${infer Name}`
    ? Name
    : never;

/** Fills `:params` (URL-encoded): `pathOf(API_ROUTES.order, { orderId })`. */
export function pathOf<P extends ApiRoute>(
  route: P,
  ...[params]: ParamsOf<P> extends never ? [] : [Record<ParamsOf<P>, string>]
): string {
  if (!params) return route;
  return route.replace(/:([A-Za-z]+)/g, (_, name: string) =>
    encodeURIComponent((params as Record<string, string>)[name] ?? ''),
  );
}
