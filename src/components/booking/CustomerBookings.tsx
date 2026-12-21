"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarX2 } from "lucide-react";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { bookingsApi, type BookingFilter } from "@/services/bookings";
import type { BookingListItem } from "@/types";
import { CancelBookingButton } from "./BookingActions";
import { FilterTabs, STATUS_OPTIONS } from "./ListParts";
import { PaymentBadge, StatusBadge } from "./StatusBadge";
import { PayNowButton } from "@/components/payments/PayNowButton";

const columns: Column<BookingListItem>[] = [
  {
    key: "package",
    header: "Package",
    cell: (b) => (
      <div className="flex items-center gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
          <Image src={b.packageImage} alt="" fill sizes="48px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="line-clamp-1 font-medium">{b.packageName}</p>
          <p className="text-muted-foreground text-xs">{b.eventType}</p>
        </div>
      </div>
    ),
  },
  {
    key: "date",
    header: "Event date",
    className: "whitespace-nowrap",
    cell: (b) => formatEventDate(b.eventDate),
  },
  {
    key: "guests",
    header: "Guests",
    align: "right",
    cell: (b) => b.guestCount.toLocaleString("en-US"),
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    className: "font-medium whitespace-nowrap",
    cell: (b) => formatPrice(b.totalAmount),
  },
  {
    key: "payment",
    header: "Payment",
    cell: (b) => <PaymentBadge status={b.status} paymentStatus={b.paymentStatus} />,
  },
  {
    key: "status",
    header: "Status",
    cell: (b) => <StatusBadge status={b.status} />,
  },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    cell: (b) => (
      <div className="flex justify-end gap-2">
        <Button
          render={<Link href={`/dashboard/customer/bookings/${b._id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View
        </Button>

        {b.status === "pending" && <CancelBookingButton id={b._id} compact />}

        {b.status === "completed" &&
          ["unpaid", "failed", "pending"].includes(b.paymentStatus) && (
            <PayNowButton bookingId={b._id} paymentStatus={b.paymentStatus} compact />
          )}
      </div>
    ),
  },
];

export function CustomerBookings() {
  const [status, setStatus] = useState<BookingFilter>("all");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["bookings", "mine", status, page],
    queryFn: () => bookingsApi.mine({ status, page, limit: 10 }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="space-y-5">
      <FilterTabs
        value={status}
        options={[...STATUS_OPTIONS]}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
      />

      <DataTable
        columns={columns}
        rows={query.data?.data}
        getRowKey={(b) => b._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={860}
        empty={{
          icon: CalendarX2,
          title: status === "all" ? "No bookings yet" : "No bookings with this status",
          description:
            status === "all"
              ? "Browse catering packages and send your first booking request."
              : "Try a different status filter.",
          action:
            status === "all" ? (
              <Button
                render={<Link href="/dashboard/customer/packages" />}
                nativeButton={false}
                variant="accent"
              >
                Explore Catering Services
              </Button>
            ) : undefined,
        }}
        pagination={
          query.data
            ? {
                page: query.data.meta.page,
                totalPages: query.data.meta.totalPages,
                onChange: setPage,
              }
            : undefined
        }
      />
    </div>
  );
}
