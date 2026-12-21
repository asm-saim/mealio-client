"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BadgeCheck, CreditCard, Hourglass, Inbox, Wallet, Clock } from "lucide-react";
import { FilterTabs } from "@/components/booking/ListParts";
import { PaymentBadge, TransactionBadge } from "@/components/booking/StatusBadge";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatCardSkeleton } from "@/components/shared/Skeletons";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatEventDate, relativeEventDay } from "@/lib/date";
import { formatMethod, formatPrice } from "@/lib/utils";
import { paymentsApi, type TransactionFilter } from "@/services/payments";
import type { BookingListItem, TransactionRow } from "@/types";
import { TRANSACTION_FILTERS } from "./CustomerPayments";
import { TransactionActions } from "./TransactionActions";

const txnColumns: Column<TransactionRow>[] = [
  {
    key: "id",
    header: "Transaction ID",
    cell: (t) => <span className="font-mono text-xs">{t.transactionId}</span>,
  },
  {
    key: "customer",
    header: "Customer",
    cell: (t) => (
      <>
        <p className="font-medium">{t.customerName}</p>
        <p className="text-muted-foreground line-clamp-1 text-xs">{t.packageName}</p>
      </>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    className: "font-medium whitespace-nowrap",
    cell: (t) => formatPrice(t.amount),
  },
  { key: "method", header: "Method", cell: (t) => formatMethod(t.method, t.methodDetail) },
  {
    key: "date",
    header: "Date",
    className: "whitespace-nowrap",
    cell: (t) => formatDateTime(t.paidAt ?? t.createdAt),
  },
  { key: "status", header: "Status", cell: (t) => <TransactionBadge status={t.status} /> },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    cell: (t) => <TransactionActions txn={t} viewer="manager" />,
  },
];

const awaitingColumns: Column<BookingListItem>[] = [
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
    key: "package",
    header: "Package",
    className: "max-w-52",
    cell: (b) => <p className="line-clamp-2 text-sm">{b.packageName}</p>,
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
          render={<Link href={`/dashboard/manager/bookings/${b._id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View booking
        </Button>
      </div>
    ),
  },
];

function Summary() {
  const query = useQuery({
    queryKey: ["payments", "manager", "summary"],
    queryFn: () => paymentsApi.summary(),
    refetchInterval: 30_000,
  });

  if (query.isPending) {
    return (
      <StatGrid className="xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </StatGrid>
    );
  }
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;

  const s = query.data;
  return (
    <StatGrid className="xl:grid-cols-4">
      <StatCard
        label="Total Revenue Received"
        value={formatPrice(s.totalReceived)}
        icon={Wallet}
        tone="green"
        hint="Verified, paid transactions"
      />
      <StatCard
        label="Successful Transactions"
        value={s.successfulTransactions}
        icon={BadgeCheck}
        tone="navy"
      />
      <StatCard
        label="Pending Payments"
        value={formatPrice(s.pendingAmount)}
        icon={Clock}
        tone="amber"
        hint="Completed events not yet paid"
      />
      <StatCard
        label="Events Awaiting Payment"
        value={s.awaitingCount}
        icon={Hourglass}
        tone="coral"
      />
    </StatGrid>
  );
}

function Transactions() {
  const [status, setStatus] = useState<TransactionFilter>("all");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["payments", "manager", "list", status, page],
    queryFn: () => paymentsApi.manager({ status, page, limit: 10 }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });

  return (
    <div className="space-y-5">
      <FilterTabs
        value={status}
        options={TRANSACTION_FILTERS}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
      />
      <DataTable
        columns={txnColumns}
        rows={query.data?.data}
        getRowKey={(t) => t._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={900}
        empty={{
          icon: CreditCard,
          title: status === "all" ? "No transactions yet" : "No transactions with this status",
          description:
            status === "all"
              ? "Payments appear here after customers pay for completed events."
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

function Awaiting() {
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["payments", "manager", "awaiting", page],
    queryFn: () => paymentsApi.awaiting({ page, limit: 10 }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });

  return (
    <DataTable
      columns={awaitingColumns}
      rows={query.data?.data}
      getRowKey={(b) => b._id}
      isLoading={query.isPending}
      isFetching={query.isPlaceholderData}
      isError={query.isError}
      errorMessage={query.error instanceof Error ? query.error.message : undefined}
      onRetry={() => query.refetch()}
      minWidth={900}
      empty={{
        icon: Inbox,
        title: "Nothing waiting for payment",
        description: "Completed events that haven't been paid yet will show up here.",
      }}
      pagination={
        query.data
          ? { page: query.data.meta.page, totalPages: query.data.meta.totalPages, onChange: setPage }
          : undefined
      }
    />
  );
}

export function ManagerPayments() {
  const [tab, setTab] = useState<"transactions" | "awaiting">("transactions");

  return (
    <div className="space-y-6">
      <Summary />
      <FilterTabs
        value={tab}
        options={[
          { value: "transactions", label: "Transactions" },
          { value: "awaiting", label: "Awaiting payment" },
        ]}
        onChange={setTab}
      />
      {tab === "transactions" ? <Transactions /> : <Awaiting />}
    </div>
  );
}