import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import {
  documentCategoriesService,
  documentsService,
} from "@/features/documents/api/documents.service";
import { DocumentDetailPage } from "@/features/documents/document-detail-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/documents/$documentId")({
  beforeLoad: ({ location }) => {
    requirePermission("documents.view", location.href);
  },
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.documents.detail(params.documentId),
        queryFn: () => documentsService.get(params.documentId),
      }),
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.documents.versions(params.documentId),
        queryFn: () => documentsService.versions(params.documentId),
      }),
      context.queryClient.ensureQueryData({
        queryKey: queryKeys.documentCategories.options,
        queryFn: () => documentCategoriesService.list({ pageSize: 100 }),
      }),
    ]);
  },
  component: DocumentDetailRoute,
});

function DocumentDetailRoute() {
  const { documentId } = Route.useParams();
  return <DocumentDetailPage documentId={documentId} />;
}
