export const BOOKING_STATUS = [
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
] as const;

export const PAYMENT_STATUS = ["unpaid", "pending", "paid", "failed", "refunded"] as const;

export const ROLES = ["customer", "manager", "admin"] as const;

export type BookingStatus = (typeof BOOKING_STATUS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUS)[number];
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  manager: "Manager",
  admin: "Admin",
};

