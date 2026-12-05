import { createFileRoute } from "@tanstack/react-router";

import { SettingsGeneralPage } from "@/features/settings/general-page";

export const Route = createFileRoute("/_app/settings/")({
  component: SettingsGeneralPage,
});
