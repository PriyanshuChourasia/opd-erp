import { createFileRoute } from "@tanstack/react-router";

import { documentCategoriesService, documentsService } from "@/features/documents/api/documents.service";
import { DocumentsPage } from "@/features/documents/documents-page";
import {
  documentsSearchSchema,
  toDocumentListParams,
} from "@/features/documents/search";
import { requirePermission } from "@/features/auth/guards";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/documents/")({
  validateSearch: (search) => documentsSearchSchema.parse(search),
  beforeLoad: ({ location }) => {
    requirePermission("documents.view", location.href);
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const params = toDocumentListParams(deps);
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.documents.list(params),
        queryFn: () => documentsService.list(params),
      }),
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.documentCategories.options,
        queryFn: () => documentCategoriesService.list({ pageSize: 100 }),
      }),
    ]);
  },
  component: DocumentsRoute,
});

function DocumentsRoute() {
  const search = Route.useSearch();
  return <DocumentsPage search={search} />;
}
