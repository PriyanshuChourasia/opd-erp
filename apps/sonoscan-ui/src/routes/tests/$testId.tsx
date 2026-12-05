import { createFileRoute } from "@tanstack/react-router";

import { TestDetail } from "@/features/tests/test-detail";

export const Route = createFileRoute("/tests/$testId")({
  component: TestDetailRoute,
});

function TestDetailRoute() {
  const { testId } = Route.useParams();

  return <TestDetail testId={testId} />;
}
