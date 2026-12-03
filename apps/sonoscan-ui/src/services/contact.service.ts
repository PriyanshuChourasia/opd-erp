import { submitResource } from "@/lib/axios/resource";
import type { ContactReceipt, ContactRequest } from "@/types/api";

export function submitContactMessage(payload: ContactRequest): Promise<ContactReceipt> {
  return submitResource<ContactReceipt, ContactRequest>("/contact", payload, {
    reference: `SN-MSG-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    message:
      "Your message is noted for this demo. Nothing was sent — wire the contact endpoint to receive it.",
  });
}
