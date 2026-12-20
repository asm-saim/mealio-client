"use client";

import type { LucideIcon } from "lucide-react";
import { SimplePager } from "@/components/booking/ListParts";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { TableSkeleton } from "@/components/shared/Skeletons";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right" | "center";
  /** Extra classes for this column's cells */
  className?: string;
}

const ALIGN = { left: "", right: "text-right", center: "text-center" } as const;

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  getRowKey: (row: T) => string;
  /** First load: shows skeleton rows */
  isLoading?: boolean;
  /** Showing previous rows while the next page loads: dims the table */
  isFetching?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  empty: { icon?: LucideIcon; title: string; description?: string; action?: React.ReactNode };
  pagination?: { page: number; totalPages: number; onChange: (page: number) => void };
  /** Below this width (px) the table scrolls sideways instead of squashing */
  minWidth?: number;
  skeletonRows?: number;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  isLoading = false,
  isFetching = false,
  isError = false,
  errorMessage,
  onRetry,
  empty,
  pagination,
  minWidth = 720,
  skeletonRows = 5,
}: DataTableProps<T>) {
  if (isLoading) return <TableSkeleton rows={skeletonRows} cols={columns.length} />;

  const list = rows ?? [];

  // A failed background refresh keeps showing the rows we already have
  if (isError && list.length === 0) return <ErrorState message={errorMessage} onRetry={onRetry} />;

  if (list.length === 0) {
    return (
      <EmptyState
        icon={empty.icon}
        title={empty.title}
        description={empty.description}
        action={empty.action}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className={cn("bg-card rounded-xl border transition-opacity", isFetching && "opacity-60")}>
        <Table style={{ minWidth }}>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key} className={ALIGN[col.align ?? "left"]}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((row) => (
              <TableRow key={getRowKey(row)}>
                {columns.map((col) => (
                  <TableCell key={col.key} className={cn(ALIGN[col.align ?? "left"], col.className)}>
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <SimplePager
          page={pagination.page}
          totalPages={pagination.totalPages}
          onChange={pagination.onChange}
        />
      )}
    </div>
  );
}