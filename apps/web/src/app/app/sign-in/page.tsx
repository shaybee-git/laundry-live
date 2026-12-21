import type { Metadata } from 'next';
import { SignInScreen } from '@/features/customer';

export const metadata: Metadata = { robots: { index: false } };

export default function SignInPage() {
  return <SignInScreen />;
}
