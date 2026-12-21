import type { Href } from 'expo-router';
import type { ServiceKey } from '@dhulai/contracts';

/** Every screen path in one place (prototype screen names in comments). */
export const ROUTES = {
  onboarding: '/onboarding',
  signIn: '/sign-in',
  signUp: '/sign-up',
  verify: (email: string) => ({ pathname: '/verify', params: { email } }) as const,
  forgotPassword: '/forgot-password',
  resetPassword: (token: string) => ({ pathname: '/reset-password', params: { token } }) as const,
  home: '/',
  orders: '/orders',
  club: '/club',
  account: '/account',
  notifications: '/notifications',
  scan: '/scan',
  service: (service: ServiceKey) =>
    ({ pathname: '/service/[service]', params: { service } }) as const,
  customPiece: '/custom-piece',
  basket: '/basket',
  slots: '/slots',
  address: '/address',
  payment: '/payment',
  addCard: '/add-card',
  placed: (id: string) => ({ pathname: '/order-placed/[id]', params: { id } }) as const,
  track: (id: string) => ({ pathname: '/track/[id]', params: { id } }) as const,
  chat: (id: string) => ({ pathname: '/chat/[id]', params: { id } }) as const,
  order: (id: string) => ({ pathname: '/order/[id]', params: { id } }) as const,
  issue: (id: string) => ({ pathname: '/report-issue/[id]', params: { id } }) as const,
  rate: (id: string) => ({ pathname: '/rate/[id]', params: { id } }) as const,
  wallet: '/wallet',
  care: '/care-profile',
  help: '/help',
} satisfies Record<string, Href | ((...args: never[]) => Href)>;
