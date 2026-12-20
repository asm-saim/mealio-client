import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { getStats } from "@/services/public";
import type { PublicStats } from "@/types";

export async function StatsBand() {
  let stats: PublicStats;
  try {
    stats = (await getStats()).data;
  } catch {
    return null;
  }

  const items = [
    { label: "Verified catering partners", value: stats.partners },
    { label: "Catering packages", value: stats.packages },
    { label: "Dishes across our menus", value: stats.dishes },
    { label: "Event categories", value: stats.categories },
  ];

  return (
    <section className="bg-navy-dark text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-14 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="text-center">
            <p className="font-heading text-coral text-5xl font-semibold">
              <AnimatedCounter to={item.value} />
            </p>
            <p className="mt-2 text-sm text-white/75">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}