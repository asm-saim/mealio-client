"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarX2, Flag, X } from "lucide-react";
import { PaymentBadge, StatusBadge } from "@/components/booking/StatusBadge";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BOOKING_STATUS, BOOKING_STATUS_META } from "@/constants/statuses";
import { useDebounce } from "@/hooks/useDebounce";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { adminApi } from "@/services/admin";
import type { AdminBookingRow } from "@/types";
import { ManagerSelect, SearchBox, selectClass } from "./filters";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...BOOKING_STATUS.map((s) => ({ value: s, label: BOOKING_STATUS_META[s].label })),
];

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "awaiting", label: "Awaiting payment" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Payment pending" },
  { value: "unpaid", label: "Unpaid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const columns: Column<AdminBookingRow>[] = [
  {
    key: "booking",
    header: "Booking",
    className: "max-w-56",
    cell: (b) => (
      <>
        <p className="flex items-center gap-1.5 font-mono text-xs">
          #{b._id.slice(-6).toUpperCase()}
          {b.flagged && <Flag className="size-3.5 text-amber-600" aria-label="Flagged" />}
        </p>
        <p className="line-clamp-1 text-sm font-medium">{b.packageName}</p>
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
  { key: "caterer", header: "Caterer", className: "max-w-40", cell: (b) => b.managerName ?? "–" },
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
  { key: "guests", header: "Guests", align: "right", cell: (b) => b.guestCount.toLocaleString("en-US") },
  {
    key: "total",
    header: "Total",
    align: "right",
    className: "font-medium whitespace-nowrap",
    cell: (b) => formatPrice(b.totalAmount),
  },
  { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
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
      <div className="flex justify-end">
        <Button
          render={<Link href={`/dashboard/admin/bookings/${b._id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View
        </Button>
      </div>
    ),
  },
];

export function AdminBookings({ fixedManagerId }: { fixedManagerId?: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [manager, setManager] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search.trim(), 400);

  const dateError = from && to && from > to ? "The 'from' date can't be after the 'to' date" : null;

  const query = useQuery({
    queryKey: ["admin", "bookings", { debounced, status, payment, manager, fixedManagerId, from, to, flaggedOnly, page }],
    queryFn: () =>
      adminApi.bookings({
        search: debounced || undefined,
        status: status as never,
        payment: payment as never,
        manager: fixedManagerId ?? (manager || undefined),
        eventFrom: from || undefined,
        eventTo: to || undefined,
        flagged: flaggedOnly ? "yes" : undefined,
        page,
        limit: 10,
      }),
    enabled: !dateError,
    placeholderData: keepPreviousData,
  });

  const hasFilters = Boolean(search || status !== "all" || payment !== "all" || manager || from || to || flaggedOnly);
  const reset = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
        <SearchBox
          value={search}
          onChange={reset(setSearch)}
          placeholder="Search by customer name..."
          label="Search bookings by customer name"
        />
        <select
          aria-label="Filter by booking status"
          className={selectClass}
          value={status}
          onChange={(e) => reset(setStatus)(e.target.value)}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by payment status"
          className={selectClass}
          value={payment}
          onChange={(e) => reset(setPayment)(e.target.value)}
        >
          {PAYMENT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {!fixedManagerId && <ManagerSelect value={manager} onChange={reset(setManager)} />}
        <div className="flex items-center gap-2">
          <Input
            type="date"
            aria-label="Event date from"
            value={from}
            onChange={(e) => reset(setFrom)(e.target.value)}
            className="h-10 w-40"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <Input
            type="date"
            aria-label="Event date to"
            value={to}
            onChange={(e) => reset(setTo)(e.target.value)}
            className="h-10 w-40"
          />
        </div>
        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={(e) => reset(setFlaggedOnly)(e.target.checked)}
            className="accent-navy size-4"
          />
          Flagged only
        </label>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setStatus("all");
              setPayment("all");
              setManager("");
              setFrom("");
              setTo("");
              setFlaggedOnly(false);
              setPage(1);
            }}
          >
            <X className="size-4" /> Clear filters
          </Button>
        )}
      </div>
      {dateError && (
        <p role="alert" className="text-destructive text-sm">
          {dateError}
        </p>
      )}

      <DataTable
        columns={columns}
        rows={dateError ? [] : query.data?.data}
        getRowKey={(b) => b._id}
        isLoading={query.isPending && !dateError}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={1180}
        empty={{
          icon: CalendarX2,
          title: hasFilters ? "No bookings match" : "No bookings yet",
          description: hasFilters ? "Try different filters." : "Bookings from customers appear here.",
        }}
        pagination={
          query.data && !dateError
            ? { page: query.data.meta.page, totalPages: query.data.meta.totalPages, onChange: setPage }
            : undefined
        }
      />
    </div>
  );
}