import { z } from "zod";
import { FOOD_CATEGORY_ORDER } from "@/constants/food";

export const menuItemFormSchema = z.object({
  _id: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Item name must be at least 2 characters")
    .max(80, "Item name must be 80 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(3, "Add a short description")
    .max(200, "Keep the description under 200 characters"),
  category: z.enum(FOOD_CATEGORY_ORDER, "Choose a food category"),
  image: z.string().optional(),
});

export const packageFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name must be 100 characters or fewer"),
  categoryId: z.string().min(1, "Choose a catering category"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be 2000 characters or fewer"),
  image: z.string().min(1, "Add a main package image"),
  gallery: z.array(z.string()).max(6, "Up to 6 gallery images"),
  pricePerPerson: z
    .number("Enter the price per person")
    .int("Price must be a whole number")
    .min(1, "Price must be at least 1 BDT")
    .max(100000, "Price is too high"),
  minGuests: z
    .number("Enter the minimum guest count")
    .int("Must be a whole number")
    .min(1, "At least 1 guest")
    .max(5000, "Maximum 5,000 guests"),
  visibility: z.enum(["published", "hidden"]),
  additionalInfo: z.string().trim().max(1000, "Keep this under 1000 characters"),
  menuItems: z
    .array(menuItemFormSchema)
    .min(1, "Add at least one menu item")
    .max(40, "Up to 40 menu items"),
});

export type PackageFormValues = z.infer<typeof packageFormSchema>;
