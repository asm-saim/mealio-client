"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BadgeCheck, CalendarCheck, ClipboardList, Hourglass, Package, PartyPopper, Wallet } from "lucide-react";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import { analyticsApi } from "@/services/analytics";
import { ChartCard } from "./ChartCard";
import { MonthlyChart } from "./MonthlyChart";
import { MonthsSelect } from "./MonthsSelect";
import { OverviewSkeleton } from "./OverviewSkeleton";
import { PopularPackages } from "./PopularPackages";
import { RecentBookings } from "./RecentBookings";
import { StatusDonut } from "./StatusDonut";

function Tile({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="bg-muted/50 rounded-lg p-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="font-heading mt-1 text-2xl font-semibold">
        {typeof value === "number" ? value.toLocaleString("en-US") : value}
      </dd>
      {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function ManagerOverview() {
  const [months, setMonths] = useState(6);

  const query = useQuery({
    queryKey: ["analytics", "manager", months],
    queryFn: () => analyticsApi.manager(months),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
    refetchInterval: 60_000,
  });

  if (query.isPending) return <OverviewSkeleton />;
  if (query.isError) {
    return (
      <ErrorState
        message="We couldn't load your dashboard numbers."
        onRetry={() => query.refetch()}
      />
    );
  }

  const { stats: s, monthly, statusDistribution, popularPackages, recent } = query.data;

  return (
    <div className={cn("space-y-8 transition-opacity", query.isPlaceholderData && "opacity-60")}>
      <StatGrid>
        <StatCard
          label="Total Catering Packages"
          value={s.packages}
          icon={Package}
          hint={`${s.publishedPackages} published`}
        />
        <StatCard
          label="Total Booking Requests"
          value={s.totalRequests}
          icon={ClipboardList}
          tone="coral"
          hint={`${s.pending} waiting for your decision`}
        />
        <StatCard
          label="Confirmed Bookings"
          value={s.confirmed}
          icon={CalendarCheck}
          hint="Accepted, upcoming or in progress"
        />
        <StatCard label="Completed Events" value={s.completed} icon={PartyPopper} tone="green" />
        <StatCard
          label="Total Revenue"
          value={formatPrice(s.revenue)}
          icon={Wallet}
          tone="green"
          hint="From verified payments"
        />
        <StatCard
          label="Completed Events Awaiting Payment"
          value={s.awaitingCount}
          icon={Hourglass}
          tone="amber"
          hint={`${formatPrice(s.awaitingAmount)} still to be paid`}
        />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Monthly revenue"
          description="Payments received each month, and how many booking requests came in."
          action={<MonthsSelect value={months} onChange={setMonths} />}
        >
          <MonthlyChart data={monthly} amountLabel="Revenue" />
        </ChartCard>

        <ChartCard title="Booking status" description="All booking requests by status.">
          <StatusDonut data={statusDistribution} />
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Payment & Revenue Overview"
          description="Payments are confirmed automatically by the payment provider."
          action={
            <Button
              render={<Link href="/dashboard/manager/payments" />}
              nativeButton={false}
              variant="outline"
              size="sm"
            >
              View payments
            </Button>
          }
        >
          <dl className="grid gap-3 sm:grid-cols-3">
            <Tile label="Total Revenue Received" value={formatPrice(s.revenue)} />
            <Tile
              label="Successful Transactions"
              value={s.successfulTransactions}
              hint="Verified payments"
            />
            <Tile
              label="Pending Payments"
              value={formatPrice(s.awaitingAmount)}
              hint={`${s.awaitingCount} completed ${s.awaitingCount === 1 ? "event" : "events"}`}
            />
          </dl>
          <p className="text-muted-foreground mt-4 flex items-center gap-2 text-xs">
            <BadgeCheck className="size-4 shrink-0" />
            Revenue only counts after the payment has been verified. It can&rsquo;t be marked as paid by hand.
          </p>
        </ChartCard>

        <ChartCard title="Most popular packages" description="Ranked by bookings (rejected and cancelled excluded).">
          <PopularPackages items={popularPackages} />
        </ChartCard>
      </div>

      <RecentBookings
        viewer="manager"
        rows={recent}
        title="Recent booking requests"
        description="Your latest requests from customers."
        viewAllHref="/dashboard/manager/bookings"
      />
    </div>
  );
}
