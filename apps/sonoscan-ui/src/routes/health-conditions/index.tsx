import { createFileRoute } from "@tanstack/react-router";

import { ConditionsCatalogue } from "@/features/health-conditions/conditions-catalogue";

export const Route = createFileRoute("/health-conditions/")({
  component: ConditionsCatalogue,
});
