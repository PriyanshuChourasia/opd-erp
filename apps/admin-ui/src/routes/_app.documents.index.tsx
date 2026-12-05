import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { documentsService } from "@/features/documents/api/documents.service";
import { DocumentsPage } from "@/features/documents/documents-page";
import {
  documentsSearchSchema,
  toDocumentListParams,
} from "@/features/documents/search";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/documents/")({
  validateSearch: (search) => documentsSearchSchema.parse(search),
  beforeLoad: ({ location }) => {
    requirePermission("documents.read", location.href);
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const params = toDocumentListParams(deps);
    await context.queryClient.ensureQueryData({
      queryKey: queryKeys.documents.list(params),
      queryFn: () => documentsService.list(params),
    });
  },
  component: DocumentsRoute,
});

function DocumentsRoute() {
  const search = Route.useSearch();
  return <DocumentsPage search={search} />;
}
