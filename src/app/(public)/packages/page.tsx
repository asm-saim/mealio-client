import { Suspense } from "react";
import { PackageFilters } from "@/components/packages/PackageFilters";
import { PackageResults } from "@/components/packages/PackageResults";
import { PageHeader } from "@/components/shared/PageHeader";
import { PackageGridSkeleton } from "@/components/shared/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, type PackagesQuery } from "@/services/public";
import type { Category } from "@/types";

export const metadata = {
  title: "Catering Packages",
  description: "Search, filter and compare catering packages for every kind of event.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value?: string | string[]) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export default async function PackagesPage({ searchParams }: { searchParams: SearchParams }) {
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
    <>
      <PageHeader
        title="Catering Packages"
        description="Compare fixed-price packages with complete menus and find the right fit for your event."
        crumbs={[{ label: "Catering Services" }]}
      />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <Suspense fallback={<Skeleton className="h-60 w-full rounded-xl" />}>
          <PackageFilters categories={categories} />
        </Suspense>

        <div className="mt-10">
          {/* A new key on every filter change shows the skeleton while the backend responds */}
          <Suspense key={JSON.stringify(query)} fallback={<PackageGridSkeleton count={6} />}>
            <PackageResults query={query} />
          </Suspense>
        </div>
      </section>
    </>
  );
}