import type { PartnerOtpPurpose, PartnerRole } from '@dhulai/contracts';
import type { Href } from 'expo-router';

/** Every screen path in one place (prototype screen names in comments). */
export const ROUTES = {
  start: '/',
  // p-auth
  signIn: '/sign-in',
  verify: (phone: string, role: PartnerRole, purpose: PartnerOtpPurpose) =>
    ({ pathname: '/verify', params: { phone, role, purpose } }) as const,
  // r-reg, r-pending
  register: '/register',
  application: '/application',
  // rider tabs: r-home, r-nav, r-earn, r-profile
  riderHome: '/(rider)',
  riderRoute: '/(rider)/route',
  riderEarnings: '/(rider)/earnings',
  riderProfile: '/(rider)/profile',
  navigate: (id: string) => ({ pathname: '/navigate/[id]', params: { id } }) as const,
  pickup: (id: string) => ({ pathname: '/pickup/[id]', params: { id } }) as const,
  handover: (id: string) => ({ pathname: '/handover/[id]', params: { id } }) as const,
  deliver: (id: string) => ({ pathname: '/deliver/[id]', params: { id } }) as const,
  // vendor tabs: v-home, v-pay, v-profile; v-order
  vendorHome: '/(vendor)',
  vendorOrder: (id: string) => ({ pathname: '/vendor-order/[id]', params: { id } }) as const,
} satisfies Record<string, Href | ((...args: never[]) => Href)>;
