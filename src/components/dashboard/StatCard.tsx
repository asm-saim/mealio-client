import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  navy: "bg-navy/10 text-navy",
  coral: "bg-coral/15 text-terracotta",
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-900",
} as const;

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "navy",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className="bg-card flex items-start justify-between gap-4 rounded-xl border p-5 shadow-sm">
      <div className="min-w-0">
        <p className="text-muted-foreground text-sm">{label}</p>
        <p className="font-heading mt-2 truncate text-3xl font-semibold">
          {typeof value === "number" ? value.toLocaleString("en-US") : value}
        </p>
        {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
      </div>
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", TONES[tone])}>
        <Icon className="size-5" />
      </span>
    </div>
  );
}

export function StatGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)}>{children}</div>;
}