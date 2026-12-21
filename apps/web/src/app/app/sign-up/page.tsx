import type { Metadata } from 'next';
import { SignUpScreen } from '@/features/customer';

export const metadata: Metadata = { robots: { index: false } };

export default function SignUpPage() {
  return <SignUpScreen />;
}
