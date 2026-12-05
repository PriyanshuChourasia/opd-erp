import { createFileRoute } from "@tanstack/react-router";

import { PackagesCatalogue } from "@/features/packages/packages-catalogue";

export interface PackagesSearch {
  q?: string;
  category?: string;
}

export const Route = createFileRoute("/packages/")({
  validateSearch: (search: Record<string, unknown>): PackagesSearch => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
  }),
  component: PackagesRoute,
});

function PackagesRoute() {
  const { q, category } = Route.useSearch();

  return <PackagesCatalogue initialQuery={q} initialCategory={category} />;
}
