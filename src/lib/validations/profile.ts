import { z } from "zod";
import { BD_PHONE_REGEX } from "./auth";

export const personalInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be 60 characters or fewer"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || BD_PHONE_REGEX.test(v), "Enter a valid mobile number, e.g. 01712345678"),
  image: z.string().optional(),
});

export const businessInfoSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(80, "Business name must be 80 characters or fewer"),
  businessDescription: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be 500 characters or fewer"),
  businessPhone: z.string().trim().regex(BD_PHONE_REGEX, "Enter a valid mobile number, e.g. 01712345678"),
  businessAddress: z
    .string()
    .trim()
    .min(5, "Enter the full business address")
    .max(200, "Address must be 200 characters or fewer"),
  businessImage: z.string().optional(),
});

export type PersonalInfoValues = z.infer<typeof personalInfoSchema>;
export type BusinessInfoValues = z.infer<typeof businessInfoSchema>;