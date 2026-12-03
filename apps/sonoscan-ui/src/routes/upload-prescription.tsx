import { createFileRoute } from "@tanstack/react-router";

import { UploadPrescriptionPage } from "@/features/prescriptions/upload-prescription-page";

export const Route = createFileRoute("/upload-prescription")({
  component: UploadPrescriptionPage,
});
