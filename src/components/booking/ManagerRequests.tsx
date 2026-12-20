"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Inbox } from "lucide-react";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { bookingsApi, type BookingFilter } from "@/services/bookings";
import type { BookingListItem } from "@/types";
import { ManagerBookingActions } from "./BookingActions";
import { FilterTabs, STATUS_OPTIONS } from "./ListParts";
import { StatusBadge } from "./StatusBadge";

const columns: Column<BookingListItem>[] = [
  {
    key: "customer",
    header: "Customer",
    cell: (b) => (
      <>
        <p className="font-medium">{b.customerName}</p>
        <p className="text-muted-foreground text-xs">{b.contactPhone}</p>
      </>
    ),
  },
  {
    key: "event",
    header: "Event",
    className: "whitespace-nowrap",
    cell: (b) => (
      <>
        <p className="font-medium">{b.eventType}</p>
        <p className="text-muted-foreground text-xs">{formatEventDate(b.eventDate)}</p>
      </>
    ),
  },
  {
    key: "location",
    header: "Location",
    className: "max-w-48",
    cell: (b) => <p className="line-clamp-2 text-sm">{b.location}</p>,
  },
  {
    key: "guests",
    header: "Guests",
    align: "right",
    cell: (b) => b.guestCount.toLocaleString("en-US"),
  },
  {
    key: "package",
    header: "Package",
    className: "max-w-44",
    cell: (b) => <p className="line-clamp-2 text-sm">{b.packageName}</p>,
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    className: "font-medium whitespace-nowrap",
    cell: (b) => formatPrice(b.totalAmount),
  },
  { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    cell: (b) => (
      <div className="flex justify-end gap-2">
        <Button
          render={<Link href={`/dashboard/manager/bookings/${b._id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View
        </Button>
        {b.status === "pending" && <ManagerBookingActions id={b._id} compact />}
      </div>
    ),
  },
];

export function ManagerRequests() {
  const [status, setStatus] = useState<BookingFilter>("pending");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["bookings", "incoming", status, page],
    queryFn: () => bookingsApi.incoming({ status, page, limit: 10 }),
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
        minWidth={1080}
        empty={{
          icon: Inbox,
          title: status === "pending" ? "No pending requests" : "No bookings with this status",
          description:
            status === "pending"
              ? "New booking requests from customers will appear here."
              : "Try a different status filter.",
        }}
        pagination={
          query.data
            ? { page: query.data.meta.page, totalPages: query.data.meta.totalPages, onChange: setPage }
            : undefined
        }
      />
    </div>
  );
}