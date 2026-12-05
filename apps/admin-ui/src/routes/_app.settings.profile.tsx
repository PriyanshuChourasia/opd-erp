import { createFileRoute } from "@tanstack/react-router";

import { SettingsProfilePage } from "@/features/settings/profile-page";

export const Route = createFileRoute("/_app/settings/profile")({
  component: SettingsProfilePage,
});
