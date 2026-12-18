/**
 * Every /v1 path the customer app calls, as `:param` patterns. The API
 * controllers, the mock handlers and the client all read this one list, so
 * a path cannot drift between them.
 */
export const API_ROUTES = {
  requestOtp: '/v1/auth/otp/request',
  verifyOtp: '/v1/auth/otp/verify',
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
