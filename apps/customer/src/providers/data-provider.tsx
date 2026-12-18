import { ApiProvider } from '@dhulai/api-client';
import { QueryClientProvider, focusManager, onlineManager } from '@tanstack/react-query';
import * as Network from 'expo-network';
import { type ReactNode, useEffect } from 'react';
import { AppState } from 'react-native';
import { useSession } from '@/lib/session';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/query-client';

// React Query learns about connectivity and app focus from the device.
onlineManager.setEventListener((setOnline) => {
  const subscription = Network.addNetworkStateListener((state) =>
    setOnline(state.isConnected !== false),
  );
  return () => subscription.remove();
});

export function DataProvider({ children }: { children: ReactNode }) {
  const { signedIn } = useSession();
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) =>
      focusManager.setFocused(status === 'active'),
    );
    return () => subscription.remove();
  }, []);
  // Signing out forgets every cached private response.
  useEffect(() => {
    if (!signedIn)
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'catalog' });
  }, [signedIn]);
  return (
    <QueryClientProvider client={queryClient}>
      <ApiProvider client={api} signedIn={signedIn}>
        {children}
      </ApiProvider>
    </QueryClientProvider>
  );
}
