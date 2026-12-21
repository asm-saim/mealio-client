"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { TransactionBadge } from "@/components/booking/StatusBadge";
import { FilterTabs } from "@/components/booking/ListParts";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { formatDateTime } from "@/lib/date";
import { formatMethod, formatPrice } from "@/lib/utils";
import { paymentsApi, type TransactionFilter } from "@/services/payments";
import type { TransactionRow } from "@/types";
import { TransactionActions } from "./TransactionActions";

export const TRANSACTION_FILTERS: { value: TransactionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const columns: Column<TransactionRow>[] = [
  {
    key: "id",
    header: "Transaction ID",
    cell: (t) => <span className="font-mono text-xs">{t.transactionId}</span>,
  },
  {
    key: "package",
    header: "Package",
    className: "max-w-52",
    cell: (t) => <p className="line-clamp-2 text-sm">{t.packageName}</p>,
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
    cell: (t) => <TransactionActions txn={t} viewer="customer" />,
  },
];

export function CustomerPayments() {
  const [status, setStatus] = useState<TransactionFilter>("all");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["payments", "mine", status, page],
    queryFn: () => paymentsApi.mine({ status, page, limit: 10 }),
    placeholderData: keepPreviousData,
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
        columns={columns}
        rows={query.data?.data}
        getRowKey={(t) => t._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={860}
        empty={{
          icon: CreditCard,
          title: status === "all" ? "No payments yet" : "No payments with this status",
          description:
            status === "all"
              ? "Once an event is completed you can pay for it, and the payment shows up here."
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