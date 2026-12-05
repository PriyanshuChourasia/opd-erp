import { createFileRoute } from "@tanstack/react-router";

import { SpecialitiesPage } from "@/features/specialities/specialities-page";

export const Route = createFileRoute("/specialities")({
  component: SpecialitiesPage,
});
