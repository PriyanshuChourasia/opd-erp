import { z } from "zod";

/** Slot windows shared with the booking dialog; kept in one place. */
export { BOOKING_SLOTS } from "./booking";

export const homeCollectionSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  city: z.string().min(1, "Choose a city"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
  address: z
    .string()
    .trim()
    .min(10, "Add a complete address so the collector can find you")
    .max(240, "Keep the address under 240 characters"),
  preferredDate: z.string().min(1, "Choose a date"),
  slot: z.string().min(1, "Choose a time slot"),
});

export type HomeCollectionFormValues = z.infer<typeof homeCollectionSchema>;
