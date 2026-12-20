"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarX2 } from "lucide-react";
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
import { CancelBookingButton } from "./BookingActions";
import { FilterTabs, SimplePager, STATUS_OPTIONS } from "./ListParts";
import { PaymentBadge, StatusBadge } from "./StatusBadge";

export function CustomerBookings() {
  const [status, setStatus] = useState<BookingFilter>("all");
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "mine", status, page],
    queryFn: () => bookingsApi.mine({ status, page, limit: 10 }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000, // status changes made by the caterer show up without a reload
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
        <TableSkeleton rows={5} cols={6} />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => refetch()}
        />
      ) : data.data.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title={status === "all" ? "No bookings yet" : "No bookings with this status"}
          description={
            status === "all"
              ? "Browse catering packages and send your first booking request."
              : "Try a different status filter."
          }
          action={
            status === "all" ? (
              <Button render={<Link href="/packages" />} nativeButton={false} variant="accent">
                Explore Catering Services
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="bg-card rounded-xl border">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Package</TableHead>
                  <TableHead>Event date</TableHead>
                  <TableHead className="text-right">Guests</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((b) => (
                  <TableRow key={b._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                          <Image src={b.packageImage} alt="" fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-medium">{b.packageName}</p>
                          <p className="text-muted-foreground text-xs">{b.eventType}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatEventDate(b.eventDate)}</TableCell>
                    <TableCell className="text-right">{b.guestCount.toLocaleString("en-US")}</TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">
                      {formatPrice(b.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <PaymentBadge status={b.status} paymentStatus={b.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          render={<Link href={`/dashboard/customer/bookings/${b._id}`} />}
                          nativeButton={false}
                          variant="outline"
                          size="sm"
                        >
                          View
                        </Button>
                        {b.status === "pending" && <CancelBookingButton id={b._id} compact />}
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