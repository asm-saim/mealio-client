import Image from "next/image";
import { Trophy } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { PopularPackage } from "@/types";
import { ChartEmpty } from "./ChartCard";

export function PopularPackages({ items }: { items: PopularPackage[] }) {
  if (items.length === 0) {
    return (
      <ChartEmpty
        icon={Trophy}
        title="No bookings yet"
        description="Your most booked packages will be ranked here."
      />
    );
  }
  const max = Math.max(...items.map((i) => i.bookings));

  return (
    <ol className="space-y-4">
      {items.map((p, index) => (
        <li key={p.packageId} className="flex items-center gap-3">
          <span className="bg-navy grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white">
            {index + 1}
          </span>
          <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
            <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-sm font-medium">{p.name}</p>
              <p className="text-sm font-semibold whitespace-nowrap tabular-nums">
                {p.bookings}{" "}
                <span className="text-muted-foreground text-xs font-normal">
                  {p.bookings === 1 ? "booking" : "bookings"}
                </span>
              </p>
            </div>
            <div className="bg-muted mt-1.5 h-2 overflow-hidden rounded-full" aria-hidden>
              <div className="bg-coral h-full rounded-full" style={{ width: `${(p.bookings / max) * 100}%` }} />
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              {p.guests.toLocaleString("en-US")} guests · {formatPrice(p.revenue)} paid
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
