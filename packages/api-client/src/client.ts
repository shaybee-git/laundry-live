import {
  API_ROUTES,
  Address,
  Basket,
  Catalog,
  ChatThread,
  Club,
  type CreateCustomPiece,
  type CreateIssue,
  type CreateRating,
  CareProfile,
  FaqList,
  type GeoPoint,
  IssueTicket,
  Me,
  NotificationList,
  OrderDetail,
  OrderList,
  OtpRequested,
  PaymentMethod,
  PlaceLookup,
  PlaceSuggestion,
  PriceRange,
  Promo,
  type SaveAddress,
  type ServiceKey,
  ResetLinkSent,
  type ResetPassword,
  Session,
  type SetBasketItem,
  type SignIn,
  type SignUp,
  SlotCalendar,
  Tracking,
  type UpdateBasket,
  type UpdateMe,
  type VerifySignUp,
  Wallet,
  pathOf,
} from '@dhulai/contracts';
import { z } from 'zod';
import { adminEndpoints } from './admin-client';
import { partnerEndpoints } from './partner-client';
import { type ApiTransport, createRequester } from './transport';

const Empty = z.undefined();

/**
 * One typed function per /v1 endpoint the apps use. In Phase 6 this
 * file is generated from the API's OpenAPI document; the signatures stay.
 */
export function createApiClient(transport: ApiTransport) {
  const request = createRequester(transport);
  const order = (orderId: string) => ({ orderId });

  return {
    ...partnerEndpoints(request),
    ...adminEndpoints(request),
    auth: {
      signUp: (input: SignUp) => request(OtpRequested, 'POST', API_ROUTES.signUp, { body: input }),
      resendSignUpCode: (email: string) =>
        request(OtpRequested, 'POST', API_ROUTES.resendSignUpCode, { body: { email } }),
      verifySignUp: (input: VerifySignUp) =>
        request(Session, 'POST', API_ROUTES.verifySignUp, { body: input }),
      signIn: (input: SignIn) => request(Session, 'POST', API_ROUTES.signIn, { body: input }),
      forgotPassword: (email: string) =>
        request(ResetLinkSent, 'POST', API_ROUTES.forgotPassword, { body: { email } }),
      resetPassword: (input: ResetPassword) =>
        request(Empty, 'POST', API_ROUTES.resetPassword, { body: input }),
      signOut: () => request(Empty, 'POST', API_ROUTES.signOut),
    },
    catalog: {
      get: () => request(Catalog, 'GET', API_ROUTES.catalog),
      customRange: (service: ServiceKey) =>
        request(PriceRange, 'GET', API_ROUTES.customPieceRange, { query: { service } }),
      faqs: () => request(FaqList, 'GET', API_ROUTES.faqs),
    },
    basket: {
      get: () => request(Basket, 'GET', API_ROUTES.basket),
      setItem: (input: SetBasketItem) =>
        request(Basket, 'PUT', API_ROUTES.basketItems, { body: input }),
      setLineQuantity: (lineId: string, quantity: number) =>
        request(Basket, 'PATCH', pathOf(API_ROUTES.basketLine, { lineId }), { body: { quantity } }),
      addCustomPiece: (input: CreateCustomPiece) =>
        request(Basket, 'POST', API_ROUTES.basketCustomPieces, { body: input }),
      respondToQuote: (lineId: string, accept: boolean) =>
        request(Basket, 'POST', pathOf(API_ROUTES.basketLineQuote, { lineId }), {
          body: { accept },
        }),
      update: (input: UpdateBasket) => request(Basket, 'PATCH', API_ROUTES.basket, { body: input }),
      promos: () => request(z.array(Promo), 'GET', API_ROUTES.promos),
      checkout: (paymentMethodId: string, idempotencyKey: string) =>
        request(OrderDetail, 'POST', API_ROUTES.checkout, {
          body: { paymentMethodId },
          idempotencyKey,
        }),
    },
    slots: {
      get: () => request(SlotCalendar, 'GET', API_ROUTES.slots),
    },
    addresses: {
      list: () => request(z.array(Address), 'GET', API_ROUTES.addresses),
      save: (input: SaveAddress) => request(Address, 'POST', API_ROUTES.addresses, { body: input }),
      lookup: (point: GeoPoint) =>
        request(PlaceLookup, 'GET', API_ROUTES.placeLookup, { query: point }),
      search: (q: string) =>
        request(z.array(PlaceSuggestion), 'GET', API_ROUTES.placeSearch, { query: { q } }),
    },
    payments: {
      list: () => request(z.array(PaymentMethod), 'GET', API_ROUTES.paymentMethods),
      saveCard: (gatewayToken: string, save: boolean) =>
        request(PaymentMethod, 'POST', API_ROUTES.cards, { body: { gatewayToken, save } }),
    },
    orders: {
      list: (state: 'active' | 'past') =>
        request(OrderList, 'GET', API_ROUTES.orders, { query: { state } }),
      get: (orderId: string) =>
        request(OrderDetail, 'GET', pathOf(API_ROUTES.order, order(orderId))),
      reorder: (orderId: string) =>
        request(Basket, 'POST', pathOf(API_ROUTES.reorder, order(orderId))),
      cancel: (orderId: string) =>
        request(OrderDetail, 'POST', pathOf(API_ROUTES.cancelOrder, order(orderId))),
      reschedule: (orderId: string, day: string, slotId: string) =>
        request(OrderDetail, 'POST', pathOf(API_ROUTES.rescheduleOrder, order(orderId)), {
          body: { day, slotId },
        }),
      tracking: (orderId: string) =>
        request(Tracking, 'GET', pathOf(API_ROUTES.tracking, order(orderId))),
      chat: (orderId: string) =>
        request(ChatThread, 'GET', pathOf(API_ROUTES.chat, order(orderId))),
      sendChat: (orderId: string, text: string) =>
        request(ChatThread, 'POST', pathOf(API_ROUTES.chat, order(orderId)), { body: { text } }),
      reportIssue: (orderId: string, input: CreateIssue) =>
        request(IssueTicket, 'POST', pathOf(API_ROUTES.issues, order(orderId)), { body: input }),
      rate: (orderId: string, input: CreateRating, idempotencyKey: string) =>
        request(OrderDetail, 'POST', pathOf(API_ROUTES.rating, order(orderId)), {
          body: input,
          idempotencyKey,
        }),
    },
    me: {
      get: () => request(Me, 'GET', API_ROUTES.me),
      update: (input: UpdateMe) => request(Me, 'PATCH', API_ROUTES.me, { body: input }),
      careProfile: () => request(CareProfile, 'GET', API_ROUTES.careProfile),
      saveCareProfile: (input: CareProfile) =>
        request(CareProfile, 'PUT', API_ROUTES.careProfile, { body: input }),
      wallet: () => request(Wallet, 'GET', API_ROUTES.wallet),
      topUp: (amount: number, paymentMethodId: string, idempotencyKey: string) =>
        request(Wallet, 'POST', API_ROUTES.walletTopUp, {
          body: { amount, paymentMethodId },
          idempotencyKey,
        }),
      setAutoTopUp: (enabled: boolean) =>
        request(Wallet, 'PUT', API_ROUTES.walletAutoTopUp, { body: { enabled } }),
      club: () => request(Club, 'GET', API_ROUTES.club),
      joinClub: (planId: string, paymentMethodId: string, idempotencyKey: string) =>
        request(Club, 'POST', API_ROUTES.joinClub, {
          body: { planId, paymentMethodId },
          idempotencyKey,
        }),
      notifications: () => request(NotificationList, 'GET', API_ROUTES.notifications),
      markAllRead: () => request(NotificationList, 'POST', API_ROUTES.notificationsRead),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
