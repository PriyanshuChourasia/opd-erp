import { fetchResource } from "@/lib/axios/resource";
import { CENTRE_CITIES, NETWORK_STATS, SAMPLE_CENTRES } from "@/data/centres";
import type { DiagnosticCentre, NetworkStat } from "@/types/catalog";

export interface CentreFilters {
  /** City name or PIN code — matched against both fields. */
  location?: string;
}

function matchesLocation(centre: DiagnosticCentre, location: string) {
  const needle = location.trim().toLowerCase();
  if (!needle) return true;

  return [centre.city, centre.area, centre.pincode, centre.name]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

export function fetchCentres(filters: CentreFilters = {}): Promise<DiagnosticCentre[]> {
  const filtered = SAMPLE_CENTRES.filter((centre) =>
    matchesLocation(centre, filters.location ?? ""),
  );
  return fetchResource<DiagnosticCentre[]>("/centres", filtered, {
    params: { location: filters.location },
  });
}

export function fetchCentreCities(): Promise<string[]> {
  return fetchResource<string[]>("/centres/cities", CENTRE_CITIES);
}

export function fetchNetworkStats(): Promise<NetworkStat[]> {
  return fetchResource<NetworkStat[]>("/network-stats", NETWORK_STATS);
}
