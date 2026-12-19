import { Redirect } from 'expo-router';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/session';

/** The app's front door: sign-in when signed out, otherwise Today. */
export function StartRedirect() {
  const session = useSession();
  return <Redirect href={session.signedIn ? ROUTES.today : ROUTES.signIn} />;
}
