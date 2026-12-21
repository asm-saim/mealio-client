import {
  BOOKING_STATUS_META,
  getPaymentDisplay,
  TRANSACTION_STATUS_META,
  type BookingStatus,
  type PaymentStatus,
  type TransactionStatus,
} from "@/constants/statuses";

import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

export function StatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  const meta = BOOKING_STATUS_META[status];
  return <span className={cn(base, meta.className, className)}>{meta.label}</span>;
}

export function PaymentBadge({
  status,
  paymentStatus,
  className,
}: {
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  className?: string;
}) {
  const meta = getPaymentDisplay(status, paymentStatus);
  return <span className={cn(base, meta.className, className)}>{meta.label}</span>;
}

export function TransactionBadge({
  status,
  className,
}: {
  status: TransactionStatus;
  className?: string;
}) {
  const meta = TRANSACTION_STATUS_META[status];
  return <span className={cn(base, meta.className, className)}>{meta.label}</span>;
}