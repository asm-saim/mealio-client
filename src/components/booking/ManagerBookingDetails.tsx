"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, FileX2 } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { getErrorStatus } from "@/lib/api";
import { bookingsApi } from "@/services/bookings";
import { BookingDetailView } from "./BookingDetailView";
import { EventStatusButton, ManagerBookingActions } from "./BookingActions";

export function ManagerBookingDetails({ id }: { id: string }) {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => bookingsApi.get(id),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    retry: (count, err) => getErrorStatus(err) !== 404 && count < 1,
  });

  const back = (
    <Button
      render={<Link href="/dashboard/manager/bookings" />}
      nativeButton={false}
      variant="ghost"
      className="mb-4 -ml-3"
    >
      <ArrowLeft className="size-4" /> Booking requests
    </Button>
  );

  if (isPending) return <PageLoader label="Loading booking..." />;

  if (isError) {
    return (
      <div>
        {back}
        {getErrorStatus(error) === 404 || getErrorStatus(error) === 400 ? (
          <EmptyState
            icon={FileX2}
            title="Booking not found"
            description="This booking doesn't exist, or it isn't one of your bookings."
          />
        ) : (
          <ErrorState onRetry={() => refetch()} />
        )}
      </div>
    );
  }

  return (
    <div>
      {back}
      <BookingDetailView
        booking={data}
        viewer="manager"
        actions={
          data.status === "pending" ? (
            <ManagerBookingActions id={data._id} />
          ) : (
            <EventStatusButton id={data._id} status={data.status} />
          )
        }
      />
    </div>
  );
}
