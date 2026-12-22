"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BadgeCheck, CircleDollarSign, Clock, CreditCard, Hourglass, Inbox, Undo2, Wallet } from "lucide-react";
import { FilterTabs } from "@/components/booking/ListParts";
import { PaymentBadge, TransactionBadge } from "@/components/booking/StatusBadge";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { TRANSACTION_FILTERS } from "@/components/payments/CustomerPayments";
import { TransactionActions } from "@/components/payments/TransactionActions";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatCardSkeleton } from "@/components/shared/Skeletons";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDateTime, formatEventDate, relativeEventDay } from "@/lib/date";
import { formatMethod, formatPrice } from "@/lib/utils";
import { adminApi } from "@/services/admin";
import type { TransactionFilter } from "@/services/payments";
import type { AdminBookingRow, AdminTransactionRow } from "@/types";
import { ManagerSelect, SearchBox } from "./filters";

const txnColumns: Column<AdminTransactionRow>[] = [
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
  { key: "caterer", header: "Caterer", className: "max-w-40", cell: (t) => t.managerName ?? "–" },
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
    cell: (t) => <TransactionActions txn={t} viewer="admin" />,
  },
];

const awaitingColumns: Column<AdminBookingRow>[] = [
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
  { key: "caterer", header: "Caterer", className: "max-w-40", cell: (b) => b.managerName ?? "–" },
  {
    key: "package",
    header: "Package",
    className: "max-w-48",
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
          render={<Link href={`/dashboard/admin/bookings/${b._id}`} />}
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
    queryKey: ["admin", "transactions", "summary"],
    queryFn: () => adminApi.transactionsSummary(),
    refetchInterval: 30_000,
  });

  if (query.isPending) {
    return (
      <StatGrid>
        {Array.from({ length: 6 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </StatGrid>
    );
  }
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;

  const s = query.data;
  return (
    <StatGrid>
      <StatCard
        label="Total Platform Revenue"
        value={formatPrice(s.totalRevenue)}
        icon={Wallet}
        tone="green"
        hint="All verified, paid transactions"
      />
      <StatCard label="Successful Transactions" value={s.paidCount} icon={BadgeCheck} tone="navy" />
      <StatCard label="Pending Transactions" value={s.pendingCount} icon={Clock} tone="amber" />
      <StatCard label="Failed Transactions" value={s.failedCount} icon={CircleDollarSign} tone="coral" />
      <StatCard
        label="Refunded"
        value={s.refundedCount}
        hint={formatPrice(s.refundedAmount)}
        icon={Undo2}
        tone="navy"
      />
      <StatCard
        label="Awaiting Customer Payment"
        value={formatPrice(s.awaitingAmount)}
        hint={`${s.awaitingCount} completed ${s.awaitingCount === 1 ? "event" : "events"}`}
        icon={Hourglass}
        tone="coral"
      />
    </StatGrid>
  );
}

function Transactions() {
  const [status, setStatus] = useState<TransactionFilter>("all");
  const [search, setSearch] = useState("");
  const [manager, setManager] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search.trim(), 400);

  const query = useQuery({
    queryKey: ["admin", "transactions", status, debounced, manager, page],
    queryFn: () =>
      adminApi.transactions({
        status,
        search: debounced || undefined,
        manager: manager || undefined,
        page,
        limit: 10,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <FilterTabs
          value={status}
          options={TRANSACTION_FILTERS}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <SearchBox
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Customer name or transaction ID..."
          label="Search transactions"
        />
        <ManagerSelect
          value={manager}
          onChange={(value) => {
            setManager(value);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={txnColumns}
        rows={query.data?.data}
        getRowKey={(t) => t._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={1000}
        empty={{
          icon: CreditCard,
          title: "No transactions found",
          description: "Payments made through Mealio appear here.",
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
    queryKey: ["admin", "bookings", "awaiting-payment", page],
    queryFn: () => adminApi.bookings({ status: "all", payment: "awaiting", page, limit: 10 }),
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
      minWidth={1000}
      empty={{
        icon: Inbox,
        title: "Nothing waiting for payment",
        description: "Completed events that customers haven't paid for yet appear here.",
      }}
      pagination={
        query.data
          ? { page: query.data.meta.page, totalPages: query.data.meta.totalPages, onChange: setPage }
          : undefined
      }
    />
  );
}

export function AdminTransactions() {
  const [tab, setTab] = useState<"transactions" | "awaiting">("transactions");

  return (
    <div className="space-y-6">
      <Summary />
      <FilterTabs
        value={tab}
        options={[
          { value: "transactions", label: "All transactions" },
          { value: "awaiting", label: "Awaiting payment" },
        ]}
        onChange={setTab}
      />
      {tab === "transactions" ? <Transactions /> : <Awaiting />}
    </div>
  );
}