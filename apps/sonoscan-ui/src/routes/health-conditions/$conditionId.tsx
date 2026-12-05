import { createFileRoute } from "@tanstack/react-router";

import { ConditionDetail } from "@/features/health-conditions/condition-detail";

export const Route = createFileRoute("/health-conditions/$conditionId")({
  component: ConditionDetailRoute,
});

function ConditionDetailRoute() {
  const { conditionId } = Route.useParams();

  return <ConditionDetail conditionId={conditionId} />;
}
