"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { TransactionBadge } from "@/components/booking/StatusBadge";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { FAILURE_REASON_LABELS } from "@/constants/statuses";
import { formatDateTime } from "@/lib/date";
import { formatMethod, formatPrice } from "@/lib/utils";
import { paymentsApi } from "@/services/payments";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className="min-w-0 text-right font-medium break-words">{children}</dd>
    </div>
  );
}

export function TransactionDetailDialog({
  id,
  open,
  onOpenChange,
  viewer,
}: {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewer: "customer" | "manager" | "admin";
}) {
  const query = useQuery({
    queryKey: ["payments", "detail", id],
    queryFn: () => paymentsApi.detail(id),
    enabled: open,
  });
  const t = query.data;
  const bookingHref =
    viewer === "customer"
      ? `/dashboard/customer/bookings/${t?.bookingId}`
      : viewer === "manager"
        ? `/dashboard/manager/bookings/${t?.bookingId}`
        : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription>Full record of this payment.</DialogDescription>
        </DialogHeader>

        {query.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : query.isError || !t ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : (
          <>
            <dl className="divide-y">
              <Row label="Transaction ID">
                <span className="font-mono text-xs">{t.transactionId}</span>
              </Row>
              <Row label="Status">
                <TransactionBadge status={t.status} />
              </Row>
              <Row label="Amount">{formatPrice(t.amount)}</Row>
              <Row label="Payment method">{formatMethod(t.method, t.methodDetail)}</Row>
              <Row label="Package">{t.packageName}</Row>
              <Row label="Customer">
                {t.customerName}
                {t.customerEmail && (
                  <span className="text-muted-foreground block text-xs font-normal">{t.customerEmail}</span>
                )}
              </Row>
              <Row label="Started">{formatDateTime(t.createdAt)}</Row>
              {t.paidAt && <Row label="Paid on">{formatDateTime(t.paidAt)}</Row>}
              {t.failureReason && (
                <Row label="Note">{FAILURE_REASON_LABELS[t.failureReason] ?? t.failureReason}</Row>
              )}
            </dl>

            <div className="flex flex-wrap gap-2 pt-2">
              {bookingHref && (
                <Button render={<Link href={bookingHref} />} nativeButton={false} variant="outline" size="sm">
                  View booking
                </Button>
              )}
              {t.receiptUrl && (
                <Button
                  render={<a href={t.receiptUrl} target="_blank" rel="noopener noreferrer" />}
                  nativeButton={false}
                  variant="outline"
                  size="sm"
                >
                  <ExternalLink className="size-4" /> View receipt
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}