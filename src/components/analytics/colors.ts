import type { BookingStatus } from "@/constants/statuses";

export const CHART = {
  navy: "#043148",
  coral: "#ff6041",
  grid: "#e6dac3",
  text: "#566873",
};

// Same hues as the status badges, so colors mean the same thing everywhere
export const STATUS_COLORS: Record<BookingStatus, string> = {
  pending: "#f59e0b",
  confirmed: "#0ea5e9",
  preparation: "#8b5cf6",
  in_progress: "#6366f1",
  completed: "#10b981",
  rejected: "#ef4444",
  cancelled: "#94a3b8",
};
