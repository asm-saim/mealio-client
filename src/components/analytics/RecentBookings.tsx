"use client";

import Link from "next/link";
import { CalendarX2 } from "lucide-react";
import { PaymentBadge, StatusBadge } from "@/components/booking/StatusBadge";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import type { BookingListItem } from "@/types";
import { SectionHeader } from "./ChartCard";

type Row = BookingListItem & { managerName?: string };
type Viewer = "customer" | "manager" | "admin";

export function RecentBookings({
  viewer,
  rows,
  title,
  description,
  viewAllHref,
}: {
  viewer: Viewer;
  rows: Row[];
  title: string;
  description?: string;
  viewAllHref: string;
}) {
  const customer: Column<Row> = {
    key: "customer",
    header: "Customer",
    cell: (b) => (
      <>
        <p className="font-medium">{b.customerName}</p>
        <p className="text-muted-foreground text-xs">{b.contactPhone}</p>
      </>
    ),
  };
  const caterer: Column<Row> = {
    key: "caterer",
    header: "Caterer",
    className: "max-w-40",
    cell: (b) => b.managerName ?? "–",
  };
  const pkg: Column<Row> = {
    key: "package",
    header: "Package",
    className: "max-w-52",
    cell: (b) => (
      <>
        <p className="line-clamp-1 font-medium">{b.packageName}</p>
        <p className="text-muted-foreground text-xs">{b.eventType}</p>
      </>
    ),
  };
  const event: Column<Row> = {
    key: "event",
    header: "Event date",
    className: "whitespace-nowrap",
    cell: (b) => formatEventDate(b.eventDate),
  };
  const total: Column<Row> = {
    key: "total",
    header: "Total",
    align: "right",
    className: "font-medium whitespace-nowrap",
    cell: (b) => formatPrice(b.totalAmount),
  };
  const status: Column<Row> = { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> };
  const payment: Column<Row> = {
    key: "payment",
    header: "Payment",
    cell: (b) => <PaymentBadge status={b.status} paymentStatus={b.paymentStatus} />,
  };
  const view: Column<Row> = {
    key: "actions",
    header: "Actions",
    align: "right",
    cell: (b) => (
      <div className="flex justify-end">
        <Button
          render={<Link href={`/dashboard/${viewer}/bookings/${b._id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View
        </Button>
      </div>
    ),
  };

  const columns =
    viewer === "customer"
      ? [pkg, event, total, status, payment, view]
      : viewer === "manager"
        ? [customer, pkg, event, total, status, payment, view]
        : [customer, caterer, pkg, event, total, status, payment, view];

  return (
    <section className="space-y-3">
      <SectionHeader
        title={title}
        description={description}
        action={
          <Button render={<Link href={viewAllHref} />} nativeButton={false} variant="outline" size="sm">
            View all
          </Button>
        }
      />
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(b) => b._id}
        minWidth={viewer === "admin" ? 1000 : 780}
        empty={{
          icon: CalendarX2,
          title: "No bookings yet",
          description:
            viewer === "customer"
              ? "Browse catering packages and send your first booking request."
              : "New booking requests will show up here.",
        }}
      />
    </section>
  );
}
