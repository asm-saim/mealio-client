import { StatGrid } from "@/components/dashboard/StatCard";
import { StatCardSkeleton } from "@/components/shared/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function OverviewSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading dashboard">
      <StatGrid>
        {Array.from({ length: cards }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-3">
        <Skeleton className="h-96 rounded-xl xl:col-span-2" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
