import Link from "next/link";
import { FilterX, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { RefreshErrorState } from "@/components/shared/RefreshErrorState";
import { Reveal } from "@/components/shared/Reveal";
import { ApiRequestError, getPackages, type PackagesQuery } from "@/services/public";
import { PackageCard } from "./PackageCard";
import { Pagination } from "./Pagination";

export async function PackageResults({
  query,
  basePath = "/packages",
}: {
  query: PackagesQuery;
  basePath?: string;
}) {
  const clearButton = (
    <Button render={<Link href={basePath} />} nativeButton={false} variant="outline">
      Clear filters
    </Button>
  );

  let result;
  try {
    result = await getPackages(query);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 400) {
      return (
        <EmptyState
          icon={FilterX}
          title="Those filters aren't valid"
          description="Check the price range or page number and try again."
          action={clearButton}
        />
      );
    }
    return (
      <RefreshErrorState
        message={error instanceof Error ? error.message : "We couldn't load the packages."}
      />
    );
  }

  const { data, meta } = result;

  if (data.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No packages found"
        description="Try a different search, widen the price range or clear your filters."
        action={clearButton}
      />
    );
  }

  return (
    <>
      <p className="text-muted-foreground mb-6 text-sm" aria-live="polite">
        <strong className="text-foreground">{meta.total}</strong> catering package
        {meta.total === 1 ? "" : "s"} available
        {meta.totalPages > 1 && ` · Page ${meta.page} of ${meta.totalPages}`}
      </p>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((pkg, i) => (
          <Reveal key={pkg._id} delay={(i % 3) * 0.08} y={24} className="h-full">
            <PackageCard pkg={pkg} />
          </Reveal>
        ))}
      </div>

      <Pagination page={meta.page} totalPages={meta.totalPages} basePath={basePath} query={query} />
    </>
  );
}