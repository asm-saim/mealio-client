"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarCheck, FileX2, MapPin, Package, Phone, Wallet } from "lucide-react";
import { FilterTabs } from "@/components/booking/ListParts";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { getErrorStatus } from "@/lib/api";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { adminApi } from "@/services/admin";
import { AdminBookings } from "@/components/admin/AdminBookings";
import { AdminPackages } from "@/components/admin/AdminPackages";
import { ActiveBadge, RoleBadge } from "./badges";
import { UserStatusAction } from "./UserStatusAction";

export function ManagerDetail({ id }: { id: string }) {
  const [tab, setTab] = useState<"packages" | "bookings">("packages");

  const query = useQuery({
    queryKey: ["admin", "user", id],
    queryFn: () => adminApi.userDetail(id),
    retry: (count, error) => ![400, 404].includes(getErrorStatus(error) ?? 0) && count < 1,
  });

  const back = (
    <Button
      render={<Link href="/dashboard/admin/managers" />}
      nativeButton={false}
      variant="ghost"
      className="-ml-3 mb-4"
    >
      <ArrowLeft className="size-4" /> All managers
    </Button>
  );

  if (query.isPending) return <PageLoader label="Loading caterer..." />;
  if (query.isError) {
    return (
      <div>
        {back}
        {[400, 404].includes(getErrorStatus(query.error) ?? 0) ? (
          <EmptyState icon={FileX2} title="Caterer not found" />
        ) : (
          <ErrorState onRetry={() => query.refetch()} />
        )}
      </div>
    );
  }

  const u = query.data;
  const b = u.business;

  return (
    <div className="space-y-6">
      <div>
        {back}
        <div className="bg-card flex flex-wrap items-start gap-4 rounded-xl border p-6 shadow-sm">
          <UserAvatar name={u.name} image={u.image} className="ring-coral size-16 ring-2" />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold">{b?.businessName || u.name}</h1>
            <p className="text-muted-foreground text-sm">
              {u.name} · {u.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge role={u.role} />
              <ActiveBadge active={u.isActive} />
              {u.createdAt && (
                <span className="text-muted-foreground text-xs">Joined {formatEventDate(u.createdAt)}</span>
              )}
            </div>
            <ul className="text-muted-foreground mt-3 space-y-1 text-sm">
              {(b?.businessPhone || u.phone) && (
                <li className="flex items-center gap-2">
                  <Phone className="size-4" /> {b?.businessPhone || u.phone}
                </li>
              )}
              {b?.businessAddress && (
                <li className="flex items-center gap-2">
                  <MapPin className="size-4" /> {b.businessAddress}
                </li>
              )}
            </ul>
            {b?.businessDescription && <p className="mt-3 max-w-2xl text-sm">{b.businessDescription}</p>}
          </div>
          <UserStatusAction user={{ _id: u.id, name: u.name, role: u.role, isActive: u.isActive }} />
        </div>
      </div>

      <StatGrid className="xl:grid-cols-4">
        <StatCard label="Packages" value={u.stats.packages} hint={`${u.stats.published} published`} icon={Package} />
        <StatCard label="Bookings" value={u.stats.bookings} icon={CalendarCheck} tone="coral" />
        <StatCard label="Completed events" value={u.stats.completed} icon={CalendarCheck} tone="green" />
        <StatCard label="Revenue received" value={formatPrice(u.stats.paidTotal)} icon={Wallet} tone="amber" />
      </StatGrid>

      <FilterTabs
        value={tab}
        options={[
          { value: "packages", label: "Packages" },
          { value: "bookings", label: "Bookings" },
        ]}
        onChange={setTab}
      />
      {tab === "packages" ? <AdminPackages fixedManagerId={id} /> : <AdminBookings fixedManagerId={id} />}
    </div>
  );
}