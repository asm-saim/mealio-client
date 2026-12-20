"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatEventDate } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { bookingsApi, type BookingFilter } from "@/services/bookings";
import { ManagerBookingActions } from "./BookingActions";
import { FilterTabs, SimplePager, STATUS_OPTIONS } from "./ListParts";
import { StatusBadge } from "./StatusBadge";

export function ManagerRequests() {
  const [status, setStatus] = useState<BookingFilter>("pending");
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "incoming", status, page],
    queryFn: () => bookingsApi.incoming({ status, page, limit: 10 }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="space-y-5">
      <FilterTabs
        value={status}
        options={[...STATUS_OPTIONS]}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
      />

      {isPending ? (
        <TableSkeleton rows={5} cols={7} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => refetch()}
        />
      ) : data.data.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={status === "pending" ? "No pending requests" : "No bookings with this status"}
          description={
            status === "pending"
              ? "New booking requests from customers will appear here."
              : "Try a different status filter."
          }
        />
      ) : (
        <>
          <div className="bg-card rounded-xl border">
            <Table className="min-w-[1080px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-right">Guests</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((b) => (
                  <TableRow key={b._id}>
                    <TableCell>
                      <p className="font-medium">{b.customerName}</p>
                      <p className="text-muted-foreground text-xs">{b.contactPhone}</p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p className="font-medium">{b.eventType}</p>
                      <p className="text-muted-foreground text-xs">{formatEventDate(b.eventDate)}</p>
                    </TableCell>
                    <TableCell className="max-w-48">
                      <p className="line-clamp-2 text-sm">{b.location}</p>
                    </TableCell>
                    <TableCell className="text-right">{b.guestCount.toLocaleString("en-US")}</TableCell>
                    <TableCell className="max-w-44">
                      <p className="line-clamp-2 text-sm">{b.packageName}</p>
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">
                      {formatPrice(b.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          render={<Link href={`/dashboard/manager/bookings/${b._id}`} />}
                          nativeButton={false}
                          variant="outline"
                          size="sm"
                        >
                          View
                        </Button>
                        {b.status === "pending" && <ManagerBookingActions id={b._id} compact />}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <SimplePager page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}