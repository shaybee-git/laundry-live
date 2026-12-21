'use client';

import { ApiProvider } from '@dhulai/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useEffect } from 'react';
import { adminApi } from '@/lib/api';
import { useSessionId } from '@/lib/session';

/** Admin data for /admin. */
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const signedIn = useSessionId('admin') !== null;
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!signedIn) queryClient.removeQueries({ queryKey: ['admin'] });
  }, [signedIn, queryClient]);
  return (
    <ApiProvider client={adminApi} signedIn={signedIn}>
      {children}
    </ApiProvider>
  );
}
