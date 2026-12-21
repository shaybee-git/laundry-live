import type { Metadata } from 'next';
import { ForgotPasswordScreen } from '@/features/customer';

export const metadata: Metadata = { robots: { index: false } };

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
