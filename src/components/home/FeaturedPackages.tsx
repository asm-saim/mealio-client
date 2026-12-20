import { PackageSearch } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { RefreshErrorState } from "@/components/shared/RefreshErrorState";
import { Reveal } from "@/components/shared/Reveal";
import { PackageCard } from "@/components/packages/PackageCard";
import { getFeaturedPackages } from "@/services/public";
import type { PackageCardData } from "@/types";

export async function FeaturedPackages() {
  let packages: PackageCardData[];
  try {
    packages = (await getFeaturedPackages(6)).data;
  } catch (error) {
    return (
      <RefreshErrorState
        message={error instanceof Error ? error.message : "We couldn't load the featured packages."}
      />
    );
  }

  if (packages.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No packages yet"
        description="Our caterers are preparing their menus. Please check back soon."
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {packages.map((pkg, i) => (
        <Reveal key={pkg._id} delay={(i % 3) * 0.08} y={24} className="h-full">
          <PackageCard pkg={pkg} />
        </Reveal>
      ))}
    </div>
  );
}