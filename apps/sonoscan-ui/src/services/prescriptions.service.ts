import { submitResource } from "@/lib/axios/resource";
import type { PrescriptionReceipt, PrescriptionRequest } from "@/types/api";

export function submitPrescription(
  payload: PrescriptionRequest,
): Promise<PrescriptionReceipt> {
  return submitResource<PrescriptionReceipt, PrescriptionRequest>(
    "/prescriptions",
    payload,
    {
      reference: `SN-RX-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      message:
        "Your prescription upload is noted for this demo. No file left your browser and no order was created.",
    },
  );
}
