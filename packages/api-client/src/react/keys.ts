/** Query keys, in one place so invalidation is predictable. */
export const queryKeys = {
  catalog: ['catalog'] as const,
  customRange: (service: string) => ['catalog', 'custom-range', service] as const,
  faqs: ['help', 'faqs'] as const,
  basket: ['basket'] as const,
  promos: ['basket', 'promos'] as const,
  slots: ['slots'] as const,
  addresses: ['addresses'] as const,
  placeLookup: (lat: number, lng: number) =>
    ['places', 'lookup', lat.toFixed(4), lng.toFixed(4)] as const,
  placeSearch: (q: string) => ['places', 'search', q] as const,
  paymentMethods: ['payment-methods'] as const,
  orders: (state: 'active' | 'past') => ['orders', 'list', state] as const,
  allOrders: ['orders'] as const,
  order: (id: string) => ['orders', 'detail', id] as const,
  tracking: (id: string) => ['orders', 'tracking', id] as const,
  chat: (id: string) => ['orders', 'chat', id] as const,
  me: ['me'] as const,
  careProfile: ['me', 'care-profile'] as const,
  wallet: ['me', 'wallet'] as const,
  club: ['club'] as const,
  notifications: ['notifications'] as const,
};
