import { useMutation } from "@tanstack/react-query";

import { createBooking, createHomeCollectionRequest } from "@/services/booking.service";
import { submitContactMessage } from "@/services/contact.service";
import { submitPrescription } from "@/services/prescriptions.service";
import { lookupReport } from "@/services/reports.service";

export function useCreateBooking() {
  return useMutation({ mutationFn: createBooking });
}

export function useCreateHomeCollection() {
  return useMutation({ mutationFn: createHomeCollectionRequest });
}

export function useReportLookup() {
  return useMutation({ mutationFn: lookupReport });
}

export function useSubmitPrescription() {
  return useMutation({ mutationFn: submitPrescription });
}

export function useSubmitContactMessage() {
  return useMutation({ mutationFn: submitContactMessage });
}
