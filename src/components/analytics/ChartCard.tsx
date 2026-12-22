import { BarChart3, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChartCard({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("bg-card rounded-xl border p-5 shadow-sm", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {description && <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Heading for a table that sits below the charts (the table brings its own card) */
export function SectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function ChartEmpty({
  title,
  description,
  icon: Icon = BarChart3,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="text-muted-foreground flex h-56 flex-col items-center justify-center gap-2 text-center">
      <Icon className="size-8 opacity-60" />
      <p className="text-foreground font-medium">{title}</p>
      {description && <p className="max-w-xs text-sm">{description}</p>}
    </div>
  );
}
