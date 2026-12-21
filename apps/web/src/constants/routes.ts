/** Every page path in one place. */
export const ROUTES = {
  // Marketing (prototype w-land)
  home: '/',
  partners: '/partners',
  privacy: '/privacy',
  terms: '/terms',
  refunds: '/refunds',
  // Customer web app
  app: '/app',
  signIn: '/app/sign-in',
  signUp: '/app/sign-up',
  forgotPassword: '/app/forgot-password',
  resetPassword: '/app/reset-password',
  custom: '/app/custom',
  basket: '/app/basket',
  checkout: '/app/checkout',
  orders: '/app/orders',
  order: (id: string) => `/app/orders/${encodeURIComponent(id)}`,
  account: '/app/account',
  // Admin web (prototype w-admin, w-ariders, w-acatalog, w-amoney)
  adminSignIn: '/admin/sign-in',
  admin: '/admin',
  adminOrders: '/admin/orders',
  adminDispatch: '/admin/dispatch',
  adminRiders: '/admin/riders',
  adminPartners: '/admin/partners',
  adminCatalog: '/admin/catalog',
  adminFinance: '/admin/finance',
  adminCustomers: '/admin/customers',
  adminPromotions: '/admin/promotions',
  adminSettings: '/admin/settings',
  adminAudit: '/admin/audit',
} as const;

/** Customer pages that need a signed-in customer (the catalogue and basket do not). */
export const CUSTOMER_PRIVATE = ['/app/checkout', '/app/orders', '/app/account'] as const;
