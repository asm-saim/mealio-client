import { z } from "zod";

export const CONTACT_SUBJECTS = [
  "General inquiry",
  "Booking help",
  "Payment question",
  "Become a catering partner",
  "Other",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  subject: z.enum(CONTACT_SUBJECTS, "Please choose a subject"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be 1000 characters or fewer"),
  website: z.string().optional(), // honeypot
});

export type ContactValues = z.infer<typeof contactSchema>;