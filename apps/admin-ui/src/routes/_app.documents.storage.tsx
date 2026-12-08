import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { documentsService } from "@/features/documents/api/documents.service";
import { DocumentStoragePage } from "@/features/documents/document-storage-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/documents/storage")({
  beforeLoad: ({ location }) => {
    requirePermission("documents.manage_storage", location.href);
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.documents.stats,
      queryFn: () => documentsService.stats(),
    }),
  component: DocumentStoragePage,
});
