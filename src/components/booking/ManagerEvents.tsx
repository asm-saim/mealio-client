"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { formatEventDate, relativeEventDay } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { bookingsApi, type EventView } from "@/services/bookings";
import type { BookingListItem } from "@/types";
import { EventStatusButton } from "./BookingActions";
import { FilterTabs } from "./ListParts";
import { PaymentBadge, StatusBadge } from "./StatusBadge";

const VIEWS: { value: EventView; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All events" },
];

const EMPTY_COPY: Record<EventView, { title: string; description: string }> = {
  upcoming: {
    title: "No upcoming events",
    description: "Events appear here once you accept a booking request.",
  },
  ongoing: {
    title: "No events in progress",
    description: "Events you mark as In Progress show up here.",
  },
  completed: {
    title: "No completed events yet",
    description: "Completed events, and whether they're paid, show up here.",
  },
  all: {
    title: "No events yet",
    description: "Accept a booking request to create your first event.",
  },
};

const columns: Column<BookingListItem>[] = [
  {
    key: "event",
    header: "Event",
    className: "whitespace-nowrap",
    cell: (b) => (
      <>
        <p className="font-medium">{b.eventType}</p>
        <p className="text-muted-foreground text-xs">
          {formatEventDate(b.eventDate)} · {relativeEventDay(b.eventDate)}
        </p>
      </>
    ),
  },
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
    key: "location",
    header: "Location",
    className: "max-w-48",
    cell: (b) => <p className="line-clamp-2 text-sm">{b.location}</p>,
  },
  { key: "guests", header: "Guests", align: "right", cell: (b) => b.guestCount.toLocaleString("en-US") },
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
  { key: "status", header: "Progress", cell: (b) => <StatusBadge status={b.status} /> },
  {
    key: "payment",
    header: "Payment",
    cell: (b) => <PaymentBadge status={b.status} paymentStatus={b.paymentStatus} />,
  },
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
        <EventStatusButton id={b._id} status={b.status} compact />
      </div>
    ),
  },
];

export function ManagerEvents() {
  const [view, setView] = useState<EventView>("upcoming");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["bookings", "events", view, page],
    queryFn: () => bookingsApi.events({ view, page, limit: 10 }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="space-y-5">
      <FilterTabs
        value={view}
        options={VIEWS}
        onChange={(next) => {
          setView(next);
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
        minWidth={1180}
        empty={{ icon: CalendarDays, ...EMPTY_COPY[view] }}
        pagination={
          query.data
            ? { page: query.data.meta.page, totalPages: query.data.meta.totalPages, onChange: setPage }
            : undefined
        }
      />
    </div>
  );
}