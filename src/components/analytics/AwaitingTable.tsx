"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PaymentBadge } from "@/components/booking/StatusBadge";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import type { AwaitingBooking } from "@/types";
import { SectionHeader } from "./ChartCard";

const columns: Column<AwaitingBooking>[] = [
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
    key: "package",
    header: "Package",
    className: "max-w-52",
    cell: (b) => <p className="line-clamp-2 text-sm">{b.packageName}</p>,
  },
  {
    key: "completed",
    header: "Completed",
    className: "whitespace-nowrap",
    cell: (b) => (b.completedAt ? formatDateTime(b.completedAt) : "–"),
  },
  {
    key: "amount",
    header: "Amount due",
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

export function AwaitingTable({
  rows,
  totalCount,
  totalAmount,
}: {
  rows: AwaitingBooking[];
  totalCount: number;
  totalAmount: number;
}) {
  return (
    <section className="space-y-3">
      <SectionHeader
        title="Completed bookings awaiting payment"
        description={
          totalCount > 0
            ? `${totalCount} completed ${totalCount === 1 ? "event" : "events"} · ${formatPrice(totalAmount)} still to be paid. Longest waiting first.`
            : "Every completed event has been paid."
        }
        action={
          <Button
            render={<Link href="/dashboard/admin/transactions" />}
            nativeButton={false}
            variant="outline"
            size="sm"
          >
            View transactions
          </Button>
        }
      />
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(b) => b._id}
        minWidth={950}
        empty={{
          icon: CheckCircle2,
          title: "Nothing waiting for payment",
          description: "Completed events that customers haven't paid for yet will appear here.",
        }}
      />
    </section>
  );
}
