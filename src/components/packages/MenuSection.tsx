import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_ORDER } from "@/constants/food";
import type { MenuItem } from "@/types";
import { MenuItemCard } from "./MenuItemCard";

export function MenuSection({ items }: { items: MenuItem[] }) {
  const groups = FOOD_CATEGORY_ORDER.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <section aria-labelledby="menu-heading">
      <h2 id="menu-heading" className="text-2xl font-semibold">
        What&rsquo;s included
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {items.length} item{items.length === 1 ? "" : "s"} in this package
      </p>

      <div className="mt-6 space-y-8">
        {groups.map((group) => (
          <div key={group.category}>
            <h3 className="text-navy mb-3 flex items-baseline gap-2 text-lg font-semibold">
              {FOOD_CATEGORY_LABELS[group.category]}s
              <span className="text-muted-foreground text-sm font-normal">({group.items.length})</span>
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <MenuItemCard key={item._id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}