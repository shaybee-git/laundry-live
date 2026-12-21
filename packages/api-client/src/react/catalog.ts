import type { ServiceKey } from '@dhulai/contracts';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './keys';
import { useApi } from './provider';

const HOUR = 60 * 60 * 1000;

export function useCatalog() {
  const { client } = useApi();
  return useQuery({ queryKey: queryKeys.catalog, queryFn: client.catalog.get, staleTime: HOUR });
}

export function useCustomRange(service: ServiceKey) {
  const { client } = useApi();
  return useQuery({
    queryKey: queryKeys.customRange(service),
    queryFn: () => client.catalog.customRange(service),
    staleTime: HOUR,
  });
}

export function useFaqs() {
  const { client } = useApi();
  return useQuery({ queryKey: queryKeys.faqs, queryFn: client.catalog.faqs, staleTime: HOUR });
}
