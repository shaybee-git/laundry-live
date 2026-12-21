import { Suspense } from 'react';
import { AdminSignInScreen } from '@/features/admin';

export default function AdminSignInPage() {
  return (
    <Suspense>
      <AdminSignInScreen />
    </Suspense>
  );
}
