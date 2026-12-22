"use client";

import { useQuery } from "@tanstack/react-query";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { ErrorState } from "@/components/shared/ErrorState";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { adminApi } from "@/services/admin";
import { ActiveBadge, RoleBadge } from "./badges";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className="min-w-0 text-right font-medium break-words">{children}</dd>
    </div>
  );
}

export function UserDetailDialog({
  id,
  open,
  onOpenChange,
}: {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const query = useQuery({
    queryKey: ["admin", "user", id],
    queryFn: () => adminApi.userDetail(id),
    enabled: open,
  });
  const u = query.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>User details</DialogTitle>
          <DialogDescription>Account information and activity.</DialogDescription>
        </DialogHeader>

        {query.isPending ? (
          <Skeleton className="h-64 w-full" />
        ) : query.isError || !u ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : (
          <>
            <div className="flex items-center gap-3">
              <UserAvatar name={u.name} image={u.image} className="size-14" />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">{u.name}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  <RoleBadge role={u.role} />
                  <ActiveBadge active={u.isActive} />
                </div>
              </div>
            </div>

            <dl className="divide-y">
              <Row label="Email">{u.email}</Row>
              <Row label="Email verified">{u.emailVerified ? "Yes" : "No"}</Row>
              <Row label="Mobile number">{u.phone || "–"}</Row>
              <Row label="Joined">{u.createdAt ? formatEventDate(u.createdAt) : "–"}</Row>
              <Row label="Bookings">
                {u.stats.bookings} ({u.stats.completed} completed)
              </Row>
              <Row label={u.role === "manager" ? "Revenue received" : "Total paid"}>
                {formatPrice(u.stats.paidTotal)}
              </Row>
              {u.role === "manager" && (
                <Row label="Packages">
                  {u.stats.packages} ({u.stats.published} published)
                </Row>
              )}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}