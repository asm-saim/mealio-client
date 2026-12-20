import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PackageCardData } from "@/types";

export function PackageCard({ pkg }: { pkg: PackageCardData }) {
  const href = `/packages/${pkg._id}`;

  return (
    <article className="group bg-card flex h-full flex-col overflow-hidden rounded-xl border shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="relative block aspect-[4/3] overflow-hidden"
      >
        <Image
          src={pkg.image}
          alt={pkg.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {pkg.category && (
          <span className="bg-coral text-foreground absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold">
            {pkg.category.name}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-xl font-semibold">
          <Link href={href} className="hover:text-navy">
            {pkg.name}
          </Link>
        </h3>
        <p className="text-muted-foreground mt-2 line-clamp-2 min-h-10 text-sm">{pkg.description}</p>

        <div className="text-muted-foreground mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" /> Min {pkg.minGuests} guests
          </span>
          <span className="flex items-center gap-1.5">
            <UtensilsCrossed className="size-3.5" /> {pkg.menuItemCount} menu items
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t pt-4">
            <div>
              <p className="text-navy text-xl leading-none font-bold">
                {pkg.pricePerPerson.toLocaleString("en-US")}{" "}
                <span className="text-sm font-medium">BDT</span>
              </p>
              <p className="text-muted-foreground mt-1 text-xs">per person</p>
            </div>
            <Button render={<Link href={href} />} nativeButton={false} size="sm">
              View Details <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}