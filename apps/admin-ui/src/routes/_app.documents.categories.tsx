import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { documentCategoriesService } from "@/features/documents/api/documents.service";
import { DocumentCategoriesPage } from "@/features/documents/document-categories-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/documents/categories")({
  beforeLoad: ({ location }) => {
    requirePermission("documents.view", location.href);
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: queryKeys.documentCategories.list({ pageSize: 100 }),
      queryFn: () => documentCategoriesService.list({ pageSize: 100 }),
    }),
  component: DocumentCategoriesPage,
});
