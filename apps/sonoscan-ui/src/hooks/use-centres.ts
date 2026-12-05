import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import {
  fetchCentreCities,
  fetchCentres,
  fetchNetworkStats,
  type CentreFilters,
} from "@/services/centres.service";

export function useCentres(filters: CentreFilters = {}) {
  return useQuery({
    queryKey: queryKeys.centres.list(filters),
    queryFn: () => fetchCentres(filters),
  });
}

export function useCentreCities() {
  return useQuery({
    queryKey: queryKeys.centres.cities,
    queryFn: fetchCentreCities,
    staleTime: 10 * 60_000,
  });
}

export function useNetworkStats() {
  return useQuery({
    queryKey: queryKeys.centres.networkStats,
    queryFn: fetchNetworkStats,
    staleTime: 10 * 60_000,
  });
}
