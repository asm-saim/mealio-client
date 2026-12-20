export const FOOD_CATEGORY_ORDER = ["appetizer", "main_course", "side", "dessert", "beverage"] as const;

export type FoodCategory = (typeof FOOD_CATEGORY_ORDER)[number];

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  appetizer: "Appetizer",
  main_course: "Main Course",
  side: "Side",
  dessert: "Dessert",
  beverage: "Beverage",
};