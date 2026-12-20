import { Suspense } from "react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { PackageFilters } from "@/components/packages/PackageFilters";
import { PackageResults } from "@/components/packages/PackageResults";
import { PackageGridSkeleton } from "@/components/shared/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, type PackagesQuery } from "@/services/public";
import type { Category } from "@/types";

export const metadata = { title: "Explore Packages" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value?: string | string[]) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export default async function CustomerPackagesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const query: PackagesQuery = {
    search: first(sp.search),
    category: first(sp.category),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    sort: first(sp.sort),
    page: first(sp.page),
  };

  const categories: Category[] = await getCategories()
    .then((r) => r.data)
    .catch(() => []);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Explore Catering Packages"
        description="Browse packages, check the full menu, then send a booking request."
      />

      <Suspense fallback={<Skeleton className="h-60 w-full rounded-xl" />}>
        <PackageFilters categories={categories} />
      </Suspense>

      <Suspense key={JSON.stringify(query)} fallback={<PackageGridSkeleton count={6} />}>
        <PackageResults query={query} basePath="/dashboard/customer/packages" />
      </Suspense>
    </div>
  );
}