export const BOOKING_STATUS = [
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
] as const;

export const PAYMENT_STATUS = [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
] as const;

export const ROLES = ["customer", "manager", "admin"] as const;

export type BookingStatus = (typeof BOOKING_STATUS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUS)[number];
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  manager: "Manager",
  admin: "Admin",
};

const badge = (colors: string) => colors;

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: badge("bg-amber-100 text-amber-900 border-amber-200"),
  },
  confirmed: {
    label: "Confirmed",
    className: badge("bg-sky-100 text-sky-900 border-sky-200"),
  },
  preparation: {
    label: "Preparation",
    className: badge("bg-violet-100 text-violet-900 border-violet-200"),
  },
  in_progress: {
    label: "In Progress",
    className: badge("bg-indigo-100 text-indigo-900 border-indigo-200"),
  },
  completed: {
    label: "Completed",
    className: badge("bg-emerald-100 text-emerald-900 border-emerald-200"),
  },
  rejected: {
    label: "Rejected",
    className: badge("bg-red-100 text-red-900 border-red-200"),
  },
  cancelled: {
    label: "Cancelled",
    className: badge("bg-slate-200 text-slate-800 border-slate-300"),
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: {
    label: "Unpaid",
    className: "bg-slate-100 text-slate-800 border-slate-200",
  },
  pending: {
    label: "Payment Pending",
    className: "bg-amber-100 text-amber-900 border-amber-200",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
  failed: {
    label: "Payment Failed",
    className: "bg-red-100 text-red-900 border-red-200",
  },
  refunded: {
    label: "Refunded",
    className: "bg-violet-100 text-violet-900 border-violet-200",
  },
};

/** What to show in the payment column, based on both statuses. */
export function getPaymentDisplay(
  status: BookingStatus,
  payment: PaymentStatus
) {
  if (status === "rejected" || status === "cancelled") {
    return {
      label: "Not applicable",
      className: "bg-slate-100 text-slate-700 border-slate-200",
    };
  }

  if (
    status === "completed" &&
    (payment === "unpaid" || payment === "failed")
  ) {
    return {
      label: "Awaiting Payment",
      className: "bg-orange-100 text-orange-900 border-orange-300",
    };
  }

  if (status !== "completed" && payment === "unpaid") {
    return {
      label: "Not due yet",
      className: "bg-slate-100 text-slate-700 border-slate-200",
    };
  }

  return PAYMENT_STATUS_META[payment];
}

export type TransactionStatus = "pending" | "paid" | "failed" | "refunded";

export const TRANSACTION_STATUS_META: Record<TransactionStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-900 border-amber-200" },
  paid: { label: "Paid", className: "bg-emerald-100 text-emerald-900 border-emerald-200" },
  failed: { label: "Failed", className: "bg-red-100 text-red-900 border-red-200" },
  refunded: { label: "Refunded", className: "bg-violet-100 text-violet-900 border-violet-200" },
};

export const FAILURE_REASON_LABELS: Record<string, string> = {
  expired: "The payment page expired before payment",
  setup_failed: "The payment could not be started",
  duplicate_payment: "Duplicate payment (refunded automatically)",
};