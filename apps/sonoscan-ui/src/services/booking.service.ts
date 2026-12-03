import { submitResource } from "@/lib/axios/resource";
import type { BookingConfirmation, BookingRequest, HomeCollectionRequest } from "@/types/api";

function reference(prefix: string) {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `SN-${prefix}-${suffix}`;
}

/**
 * Books a test or package. In mock mode nothing is stored or sent — the UI says
 * so explicitly after submission.
 */
export function createBooking(payload: BookingRequest): Promise<BookingConfirmation> {
  const message =
    payload.collectionMode === "home"
      ? "Your home collection request is noted for this demo. No sample has been scheduled."
      : "Your centre visit request is noted for this demo. No appointment has been scheduled.";

  return submitResource<BookingConfirmation, BookingRequest>(
    "/bookings",
    payload,
    { reference: reference("BK"), message },
  );
}

export function createHomeCollectionRequest(
  payload: HomeCollectionRequest,
): Promise<BookingConfirmation> {
  return submitResource<BookingConfirmation, HomeCollectionRequest>(
    "/home-collection",
    payload,
    {
      reference: reference("HC"),
      message:
        "Your home collection request is noted for this demo. No visit has been scheduled.",
    },
  );
}
