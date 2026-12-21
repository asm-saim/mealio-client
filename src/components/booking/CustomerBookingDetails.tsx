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
import { CancelBookingButton } from "./BookingActions";
import { BookingDetailView } from "./BookingDetailView";
import { PayNowButton } from "@/components/payments/PayNowButton";

export function CustomerBookingDetails({ id }: { id: string }) {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => bookingsApi.get(id),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    retry: (count, err) => getErrorStatus(err) !== 404 && count < 1,
  });

  const back = (
    <Button
      render={<Link href="/dashboard/customer/bookings" />}
      nativeButton={false}
      variant="ghost"
      className="-ml-3 mb-4"
    >
      <ArrowLeft className="size-4" /> All bookings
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
            description="This booking doesn't exist, or it doesn't belong to your account."
          />
        ) : (
          <ErrorState onRetry={() => refetch()} />
        )}
      </div>
    );
  }

  const canPay =
    data.status === "completed" &&
    ["unpaid", "failed", "pending"].includes(data.paymentStatus);

  return (
    <div>
      {back}
      <BookingDetailView
        booking={data}
        viewer="customer"
        actions={
          data.status === "pending" ? (
            <CancelBookingButton id={data._id} />
          ) : undefined
        }
        paymentAction={
          canPay ? (
            <PayNowButton
              bookingId={data._id}
              paymentStatus={data.paymentStatus}
            />
          ) : undefined
        }
      />
    </div>
  );
}