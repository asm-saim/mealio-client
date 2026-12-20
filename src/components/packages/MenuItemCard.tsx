import Image from "next/image";
import {
  Beef,
  CakeSlice,
  CupSoda,
  Salad,
  Sandwich,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { FOOD_CATEGORY_LABELS, type FoodCategory } from "@/constants/food";
import type { MenuItem } from "@/types";

const ICONS: Record<FoodCategory, LucideIcon> = {
  appetizer: Sandwich,
  main_course: Beef,
  side: Salad,
  dessert: CakeSlice,
  beverage: CupSoda,
};

export function MenuItemCard({ item }: { item: MenuItem }) {
  const Icon = ICONS[item.category] ?? UtensilsCrossed;

  return (
    <div className="bg-card flex h-full gap-4 rounded-xl border p-4">
      <div className="bg-accent text-navy relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg">
        {item.image ? (
          <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
        ) : (
          <Icon className="size-7" />
        )}
      </div>
      <div className="min-w-0">
        <h4 className="font-semibold">{item.name}</h4>
        <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">{item.description}</p>
        <span className="text-terracotta mt-2 inline-block text-xs font-semibold tracking-wide uppercase">
          {FOOD_CATEGORY_LABELS[item.category]}
        </span>
      </div>
    </div>
  );
}