'use client';

import { ApiProvider } from '@dhulai/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useEffect } from 'react';
import { customerApi } from '@/lib/api';
import { useSessionId } from '@/lib/session';

/** Customer data for the marketing pages and the customer web app. */
export function CustomerDataProvider({ children }: { children: ReactNode }) {
  const signedIn = useSessionId('customer') !== null;
  const queryClient = useQueryClient();
  // Signing out forgets every private response; the catalogue stays.
  useEffect(() => {
    if (!signedIn) {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'catalog' && query.queryKey[0] !== 'admin',
      });
    }
  }, [signedIn, queryClient]);
  return (
    <ApiProvider client={customerApi} signedIn={signedIn}>
      {children}
    </ApiProvider>
  );
}
