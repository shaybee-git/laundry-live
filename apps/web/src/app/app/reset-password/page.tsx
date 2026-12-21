import type { Metadata } from 'next';
import { ResetPasswordScreen } from '@/features/customer';

export const metadata: Metadata = { robots: { index: false } };

export default function ResetPasswordPage() {
  return <ResetPasswordScreen />;
}
