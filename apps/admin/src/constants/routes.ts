import type { AdminOrderFilter } from '@dhulai/contracts';
import type { Href } from 'expo-router';

/** Every screen path in one place (prototype screen names in comments). */
export const ROUTES = {
  start: '/',
  signIn: '/sign-in',
  verify: (email: string) => ({ pathname: '/verify', params: { email } }) as const,
  // tabs: a-today, a-orders, a-riders, a-money, a-catalog
  today: '/(tabs)',
  orders: '/(tabs)/orders',
  riders: '/(tabs)/riders',
  finance: '/(tabs)/finance',
  catalog: '/(tabs)/catalog',
  // a-insights, a-assign, a-rider, a-additem
  insights: '/insights',
  assign: (id: string) => ({ pathname: '/assign/[id]', params: { id } }) as const,
  rider: (id: string) => ({ pathname: '/rider/[id]', params: { id } }) as const,
  addItem: '/add-item',
  settings: '/settings',
  account: '/account',
} satisfies Record<string, Href | ((...args: never[]) => Href)>;

/** The Orders tab opened on one filter (from Today's "Needs attention"). */
export const ordersWith = (filter: AdminOrderFilter): Href => ({
  pathname: '/(tabs)/orders',
  params: { filter },
});
