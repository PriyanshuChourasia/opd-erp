import { createFileRoute } from "@tanstack/react-router";

import { SettingsSecurityPage } from "@/features/settings/security-page";

export const Route = createFileRoute("/_app/settings/security")({
  component: SettingsSecurityPage,
});
