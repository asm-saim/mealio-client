import { z } from "zod";
import { addDaysISO, todayInDhaka } from "@/lib/date";
import { BD_PHONE_REGEX } from "./auth";

export const EVENT_TYPES = [
  "Wedding",
  "Corporate Event",
  "Birthday Party",
  "Outdoor Event",
  "Family Gathering",
  "Other",
] as const;

export const makeBookingSchema = (minGuests: number) =>
  z.object({
    eventType: z.enum(EVENT_TYPES, "Please choose an event type"),
    eventDate: z
      .string()
      .min(1, "Choose an event date")
      .refine((d) => d >= addDaysISO(todayInDhaka(), 1), "Event date must be tomorrow or later")
      .refine((d) => d <= addDaysISO(todayInDhaka(), 730), "Event date must be within the next 2 years"),
    location: z
      .string()
      .trim()
      .min(5, "Enter the full event address (at least 5 characters)")
      .max(200, "Address must be 200 characters or fewer"),
    guestCount: z
      .number("Enter the number of guests")
      .int("Guest count must be a whole number")
      .min(minGuests, `This package needs at least ${minGuests} guests`)
      .max(5000, "For events above 5,000 guests, please contact us"),
    contactPhone: z
      .string()
      .trim()
      .regex(BD_PHONE_REGEX, "Enter a valid mobile number, e.g. 01712345678"),
    specialRequirements: z.string().trim().max(500, "Keep special requirements under 500 characters"),
  });

export type BookingFormValues = z.infer<ReturnType<typeof makeBookingSchema>>;