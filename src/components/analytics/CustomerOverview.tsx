"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BadgeCheck, CalendarCheck, Clock, Hourglass, PartyPopper, Wallet } from "lucide-react";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import { analyticsApi } from "@/services/analytics";
import { ChartCard } from "./ChartCard";
import { MonthlyChart } from "./MonthlyChart";
import { MonthsSelect } from "./MonthsSelect";
import { OverviewSkeleton } from "./OverviewSkeleton";
import { RecentBookings } from "./RecentBookings";
import { StatusDonut } from "./StatusDonut";

export function CustomerOverview() {
  const [months, setMonths] = useState(6);

  const query = useQuery({
    queryKey: ["analytics", "customer", months],
    queryFn: () => analyticsApi.customer(months),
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

  const { stats: s, monthly, statusDistribution, recent } = query.data;

  return (
    <div className={cn("space-y-8 transition-opacity", query.isPlaceholderData && "opacity-60")}>
      <StatGrid>
        <StatCard label="Total Bookings" value={s.totalBookings} icon={CalendarCheck} hint="Every request you've sent" />
        <StatCard label="Pending Requests" value={s.pending} icon={Clock} tone="amber" hint="Waiting for the caterer" />
        <StatCard
          label="Confirmed Bookings"
          value={s.confirmed}
          icon={BadgeCheck}
          hint="Accepted, upcoming or in progress"
        />
        <StatCard label="Completed Events" value={s.completed} icon={PartyPopper} tone="green" />
        <StatCard
          label="Total Amount Paid"
          value={formatPrice(s.totalPaid)}
          icon={Wallet}
          tone="coral"
          hint={`${s.paymentsMade} ${s.paymentsMade === 1 ? "payment" : "payments"} made`}
        />
        <StatCard
          label="Awaiting Payment"
          value={formatPrice(s.awaitingAmount)}
          icon={Hourglass}
          tone="amber"
          hint={`${s.awaitingCount} completed ${s.awaitingCount === 1 ? "event" : "events"}`}
        />
      </StatGrid>

      {s.awaitingCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-300 bg-orange-50 px-5 py-4">
          <p className="text-sm text-orange-950">
            <strong>
              {s.awaitingCount} completed {s.awaitingCount === 1 ? "event is" : "events are"} waiting for payment
            </strong>{" "}
            ({formatPrice(s.awaitingAmount)}).
          </p>
          <Button
            render={<Link href="/dashboard/customer/bookings" />}
            nativeButton={false}
            variant="accent"
            size="sm"
          >
            Go to my bookings
          </Button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Your spending"
          description="What you paid each month, and how many bookings you requested."
          action={<MonthsSelect value={months} onChange={setMonths} />}
        >
          <MonthlyChart data={monthly} amountLabel="Paid" />
        </ChartCard>

        <ChartCard title="Booking status" description="Where all your bookings stand.">
          <StatusDonut data={statusDistribution} />
        </ChartCard>
      </div>

      <RecentBookings
        viewer="customer"
        rows={recent}
        title="Recent bookings"
        description="Your latest requests and their current status."
        viewAllHref="/dashboard/customer/bookings"
      />
    </div>
  );
}
