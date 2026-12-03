import { createFileRoute } from "@tanstack/react-router";

import { TestsCatalogue } from "@/features/tests/tests-catalogue";

export interface TestsSearch {
  q?: string;
  category?: string;
  condition?: string;
  price?: string;
}

export const Route = createFileRoute("/tests/")({
  validateSearch: (search: Record<string, unknown>): TestsSearch => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
    condition: typeof search.condition === "string" ? search.condition : undefined,
    price: typeof search.price === "string" ? search.price : undefined,
  }),
  component: TestsRoute,
});

function TestsRoute() {
  const { q, category, condition, price } = Route.useSearch();

  return (
    <TestsCatalogue
      initialQuery={q}
      initialCategory={category}
      initialCondition={condition}
      initialPrice={price}
    />
  );
}
