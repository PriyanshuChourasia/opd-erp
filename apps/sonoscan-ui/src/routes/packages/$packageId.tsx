import { createFileRoute } from "@tanstack/react-router";

import { PackageDetail } from "@/features/packages/package-detail";

export const Route = createFileRoute("/packages/$packageId")({
  component: PackageDetailRoute,
});

function PackageDetailRoute() {
  const { packageId } = Route.useParams();

  return <PackageDetail packageId={packageId} />;
}
