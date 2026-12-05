import { createFileRoute, notFound } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { documentsService } from "@/features/documents/api/documents.service";
import { DocumentDetailPage } from "@/features/documents/document-detail-page";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_app/documents/$documentId")({
  beforeLoad: ({ location }) => {
    requirePermission("documents.read", location.href);
  },
  loader: async ({ context, params }) => {
    const document = await context.queryClient.ensureQueryData({
      queryKey: queryKeys.documents.detail(params.documentId),
      queryFn: () => documentsService.get(params.documentId),
    });
    if (!document) throw notFound();
  },
  component: DocumentDetailRoute,
});

function DocumentDetailRoute() {
  const { documentId } = Route.useParams();
  return <DocumentDetailPage documentId={documentId} />;
}
