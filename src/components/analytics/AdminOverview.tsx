"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarCheck, ClipboardCheck, Package, UserCog, Users, Wallet } from "lucide-react";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { cn, formatPrice } from "@/lib/utils";
import { analyticsApi } from "@/services/analytics";
import { AwaitingTable } from "./AwaitingTable";
import { ChartCard } from "./ChartCard";
import { ManagersChart } from "./ManagersChart";
import { MonthlyChart } from "./MonthlyChart";
import { MonthsSelect } from "./MonthsSelect";
import { OverviewSkeleton } from "./OverviewSkeleton";
import { PopularPackages } from "./PopularPackages";
import { RecentBookings } from "./RecentBookings";
import { StatusDonut } from "./StatusDonut";

export function AdminOverview() {
  const [months, setMonths] = useState(6);

  const query = useQuery({
    queryKey: ["analytics", "admin", months],
    queryFn: () => analyticsApi.admin(months),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
    refetchInterval: 60_000,
  });

  if (query.isPending) return <OverviewSkeleton />;
  if (query.isError) {
    return (
      <ErrorState
        message="We couldn't load the platform statistics."
        onRetry={() => query.refetch()}
      />
    );
  }

  const d = query.data;
  const s = d.stats;

  return (
    <div className={cn("space-y-8 transition-opacity", query.isPlaceholderData && "opacity-60")}>
      <StatGrid>
        <StatCard label="Total Registered Customers" value={s.customers} icon={Users} />
        <StatCard
          label="Total Catering Managers"
          value={s.managers}
          icon={UserCog}
          tone="coral"
          hint={`${s.activeManagers} active`}
        />
        <StatCard
          label="Total Catering Packages"
          value={s.packages}
          icon={Package}
          hint={`${s.publishedPackages} visible to customers`}
        />
        <StatCard label="Total Bookings" value={s.totalBookings} icon={CalendarCheck} tone="amber" />
        <StatCard label="Total Completed Events" value={s.completedEvents} icon={ClipboardCheck} tone="green" />
        <StatCard
          label="Total Revenue Received"
          value={formatPrice(s.revenue)}
          icon={Wallet}
          tone="green"
          hint={`${s.successfulTransactions} verified ${s.successfulTransactions === 1 ? "payment" : "payments"}`}
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Monthly revenue"
          description="Verified payments received each month, and booking requests per month."
          action={<MonthsSelect value={months} onChange={setMonths} />}
        >
          <MonthlyChart data={d.monthly} amountLabel="Revenue" />
        </ChartCard>

        <ChartCard title="Booking status" description="Every booking on the platform.">
          <StatusDonut data={d.statusDistribution} />
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Bookings per catering manager" description="The busiest caterers, by total bookings.">
          <ManagersChart data={d.bookingsPerManager} />
        </ChartCard>

        <ChartCard title="Most popular packages" description="Ranked by bookings across the platform.">
          <PopularPackages items={d.popularPackages} />
        </ChartCard>
      </div>

      <AwaitingTable rows={d.awaiting} totalCount={s.awaitingCount} totalAmount={s.awaitingAmount} />

      <RecentBookings
        viewer="admin"
        rows={d.recent}
        title="Recent bookings"
        description="The latest booking requests on the platform."
        viewAllHref="/dashboard/admin/bookings"
      />
    </div>
  );
}
