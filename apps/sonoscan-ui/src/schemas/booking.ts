import { z } from "zod";

export const BOOKING_SLOTS = [
  "7:00 – 9:00 am",
  "9:00 – 11:00 am",
  "11:00 am – 1:00 pm",
  "2:00 – 4:00 pm",
  "4:00 – 6:00 pm",
  "6:00 – 8:00 pm",
] as const;

export const bookingSchema = z.object({
  itemName: z
    .string()
    .trim()
    .min(2, "Tell us which test or package you'd like to book")
    .max(120, "Keep this under 120 characters"),
  name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  city: z.string().min(1, "Choose a city"),
  collectionMode: z.enum(["home", "centre"]),
  preferredDate: z.string().min(1, "Choose a date"),
  slot: z.string().min(1, "Choose a time slot"),
  notes: z.string().trim().max(300, "Keep notes under 300 characters"),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
