import { createFileRoute } from "@tanstack/react-router";

import { HomeCollectionPage } from "@/features/home-collection/home-collection-page";

export const Route = createFileRoute("/home-collection")({
  component: HomeCollectionPage,
});
