"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { FilterTabs } from "@/components/booking/ListParts";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDebounce } from "@/hooks/useDebounce";
import { formatEventDate } from "@/lib/date";
import { adminApi } from "@/services/admin";
import type { AdminUserRow } from "@/types";
import { ActiveBadge, RoleBadge } from "./badges";
import { ChangeRoleDialog } from "./ChangeRoleDialog";
import { SearchBox } from "./filters";
import { UserCell } from "./UserCell";
import { UserDetailDialog } from "./UserDetailDialog";
import { UserStatusAction } from "./UserStatusAction";

type RoleTab = "customer" | "admin" | "all";
const TABS: { value: RoleTab; label: string }[] = [
  { value: "customer", label: "Customers" },
  { value: "admin", label: "Admins" },
  { value: "all", label: "All users" },
];

function UserActions({ user }: { user: AdminUserRow }) {
  const { user: me } = useCurrentUser();
  const [viewing, setViewing] = useState(false);
  const [changingRole, setChangingRole] = useState(false);
  const isMe = me?.id === user._id;

  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => setViewing(true)}>
        View
      </Button>
      {!isMe && (
        <Button variant="outline" size="sm" onClick={() => setChangingRole(true)}>
          Role
        </Button>
      )}
      <UserStatusAction user={user} />

      <UserDetailDialog id={user._id} open={viewing} onOpenChange={setViewing} />
      {changingRole && <ChangeRoleDialog user={user} onClose={() => setChangingRole(false)} />}
    </div>
  );
}

const columns: Column<AdminUserRow>[] = [
  { key: "user", header: "User", cell: (u) => <UserCell title={u.name} sub={u.email} image={u.image} /> },
  { key: "phone", header: "Phone", className: "whitespace-nowrap", cell: (u) => u.phone || "–" },
  { key: "role", header: "Role", cell: (u) => <RoleBadge role={u.role} /> },
  { key: "bookings", header: "Bookings", align: "right", cell: (u) => u.bookingCount },
  { key: "status", header: "Status", cell: (u) => <ActiveBadge active={u.isActive} /> },
  {
    key: "joined",
    header: "Joined",
    className: "whitespace-nowrap",
    cell: (u) => (u.createdAt ? formatEventDate(u.createdAt) : "–"),
  },
  { key: "actions", header: "Actions", align: "right", cell: (u) => <UserActions user={u} /> },
];

export function AdminCustomers() {
  const [role, setRole] = useState<RoleTab>("customer");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search.trim(), 400);

  const query = useQuery({
    queryKey: ["admin", "users", "people", role, debounced, page],
    queryFn: () =>
      adminApi.users({ role, status: "all", search: debounced || undefined, page, limit: 10 }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterTabs
          value={role}
          options={TABS}
          onChange={(next) => {
            setRole(next);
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
          label="Search users"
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
        minWidth={980}
        empty={{
          icon: Users,
          title: debounced ? "No users match your search" : "No users here yet",
          description: debounced ? "Try a different name or email." : "Registered users appear here.",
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