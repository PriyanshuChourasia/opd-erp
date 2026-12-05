import { createFileRoute } from "@tanstack/react-router";

import { CentresPage } from "@/features/centres/centres-page";

export interface CentresSearch {
  location?: string;
}

export const Route = createFileRoute("/centres")({
  validateSearch: (search: Record<string, unknown>): CentresSearch => ({
    location:
      typeof search.location === "string" && search.location.trim()
        ? search.location
        : undefined,
  }),
  component: CentresRoute,
});

function CentresRoute() {
  const { location } = Route.useSearch();

  return <CentresPage initialLocation={location} />;
}
