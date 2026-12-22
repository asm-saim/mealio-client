import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be 50 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(300, "Description must be 300 characters or fewer"),
  image: z.string().min(1, "Add an image for this category"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;