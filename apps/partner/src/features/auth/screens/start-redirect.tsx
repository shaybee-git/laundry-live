import { usePartnerMe } from '@dhulai/api-client';
import { Redirect } from 'expo-router';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';

/**
 * The app's front door: sign-in when signed out, the laundry partner's orders,
 * or for a rider the screen that fits the application status.
 */
export function StartRedirect() {
  const session = useSession();
  const me = usePartnerMe();
  if (!session.signedIn) return <Redirect href={ROUTES.signIn} />;
  if (session.role === 'vendor') return <Redirect href={ROUTES.vendorHome} />;
  if (me.data?.role === 'rider') {
    if (me.data.status === 'NONE') return <Redirect href={ROUTES.register} />;
    if (me.data.status === 'APPROVED') return <Redirect href={ROUTES.riderHome} />;
    return <Redirect href={ROUTES.application} />;
  }
  return (
    <Screen back={false} title="">
      {me.isError ? <ErrorBlock onRetry={() => void me.refetch()} /> : <LoadingBlocks rows={3} />}
    </Screen>
  );
}
