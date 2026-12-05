import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { storageService } from "@/features/storage/api/storage.service";
import { StoragePage } from "@/features/storage/storage-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/storage/")({
  beforeLoad: ({ location }) => {
    requirePermission("storage.read", location.href);
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.storage,
      queryFn: () => storageService.get(),
    }),
  component: StoragePage,
});
