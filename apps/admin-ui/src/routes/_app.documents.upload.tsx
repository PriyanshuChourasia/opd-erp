import { createFileRoute } from "@tanstack/react-router";

import { requirePermission } from "@/features/auth/guards";
import { DocumentUploadPage } from "@/features/documents/upload-page";

export const Route = createFileRoute("/_app/documents/upload")({
  beforeLoad: ({ location }) => {
    requirePermission("documents.upload", location.href);
  },
  component: DocumentUploadPage,
});
