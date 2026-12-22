"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { UserCog } from "lucide-react";
import { FilterTabs } from "@/components/booking/ListParts";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { formatEventDate } from "@/lib/date";
import { adminApi } from "@/services/admin";
import type { AdminUserRow } from "@/types";
import { ActiveBadge } from "./badges";
import { SearchBox } from "./filters";
import { UserCell } from "./UserCell";
import { UserStatusAction } from "./UserStatusAction";

type StatusFilter = "all" | "active" | "inactive";
const TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Deactivated" },
];

const columns: Column<AdminUserRow>[] = [
  {
    key: "manager",
    header: "Caterer",
    cell: (u) => (
      <UserCell title={u.businessName || u.name} sub={`${u.name} · ${u.email}`} image={u.image} />
    ),
  },
  { key: "phone", header: "Phone", className: "whitespace-nowrap", cell: (u) => u.phone || "–" },
  { key: "packages", header: "Packages", align: "right", cell: (u) => u.packageCount },
  { key: "bookings", header: "Bookings", align: "right", cell: (u) => u.bookingCount },
  { key: "status", header: "Status", cell: (u) => <ActiveBadge active={u.isActive} /> },
  {
    key: "joined",
    header: "Joined",
    className: "whitespace-nowrap",
    cell: (u) => (u.createdAt ? formatEventDate(u.createdAt) : "–"),
  },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    cell: (u) => (
      <div className="flex items-center justify-end gap-2">
        <Button
          render={<Link href={`/dashboard/admin/managers/${u._id}`} />}
          nativeButton={false}
          variant="outline"
          size="sm"
        >
          View
        </Button>
        <UserStatusAction user={u} />
      </div>
    ),
  },
];

export function AdminManagers() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search.trim(), 400);

  const query = useQuery({
    queryKey: ["admin", "users", "manager", status, debounced, page],
    queryFn: () =>
      adminApi.users({ role: "manager", status, search: debounced || undefined, page, limit: 10 }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterTabs
          value={status}
          options={TABS}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <SearchBox
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by name or email..."
          label="Search catering managers"
        />
      </div>

      <DataTable
        columns={columns}
        rows={query.data?.data}
        getRowKey={(u) => u._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={900}
        empty={{
          icon: UserCog,
          title: debounced || status !== "all" ? "No managers match" : "No catering managers yet",
          description: "Use Add manager to authorize a registered user as a caterer.",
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