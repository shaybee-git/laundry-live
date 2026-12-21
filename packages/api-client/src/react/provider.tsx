import { createContext, type ReactNode, use } from 'react';
import type { ApiClient } from '../client';

interface ApiContextValue {
  client: ApiClient;
  /** Private queries wait until the user is signed in. */
  signedIn: boolean;
}

const ApiContext = createContext<ApiContextValue | null>(null);

/** Gives the hooks their client. Each app builds the client in its data layer. */
export function ApiProvider({
  client,
  signedIn,
  children,
}: ApiContextValue & { children: ReactNode }) {
  return <ApiContext value={{ client, signedIn }}>{children}</ApiContext>;
}

export function useApi(): ApiContextValue {
  const value = use(ApiContext);
  if (!value) throw new Error('useApi must be used inside <ApiProvider>.');
  return value;
}
