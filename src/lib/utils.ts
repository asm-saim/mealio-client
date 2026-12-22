
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name?: string | null) {
  if (!name) return "U";

  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

/** Only allow internal redirect paths. Blocks open redirects like //evil.com */
export function getSafeRedirect(
  value: string | null | undefined,
  fallback = "/dashboard"
) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return fallback;
  }

  return value;
}

export const formatPrice = (amount: number) =>
  `${amount.toLocaleString("en-US")} BDT`;

export const formatMethod = (method: string, detail?: string) =>
  detail ?? method.replaceAll("_", " ").replace(/^\w/, (c) => c.toUpperCase());

export const formatCompact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);