"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Flag, FileX2 } from "lucide-react";
import { toast } from "sonner";
import { BookingDetailView } from "@/components/booking/BookingDetailView";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage, getErrorStatus } from "@/lib/api";
import { adminApi } from "@/services/admin";
import { bookingsApi } from "@/services/bookings";
import type { BookingDetail } from "@/types";

const CANCELLABLE = ["pending", "confirmed", "preparation", "in_progress"];

function AdminActions({ booking }: { booking: BookingDetail }) {
  const queryClient = useQueryClient();
  const [flagOpen, setFlagOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [note, setNote] = useState(booking.adminNote ?? "");
  const [reason, setReason] = useState("");

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["booking", booking._id] }),
      queryClient.invalidateQueries({ queryKey: ["admin"] }),
    ]);
  };

  const flag = useMutation({
    mutationFn: () => adminApi.flagBooking(booking._id, !booking.flagged, note.trim() || undefined),
    onSuccess: async () => {
      toast.success(booking.flagged ? "Flag removed" : "Booking flagged for review");
      setFlagOpen(false);
      await refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const cancel = useMutation({
    mutationFn: () => adminApi.cancelBooking(booking._id, reason.trim()),
    onSuccess: async () => {
      toast.success("Booking cancelled. Both sides were notified.");
      setCancelOpen(false);
      await refresh();
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      setCancelOpen(false);
      await refresh();
    },
  });

  return (
    <>
      <Button variant="outline" onClick={() => setFlagOpen(true)}>
        <Flag className="size-4" /> {booking.flagged ? "Edit or remove flag" : "Flag for review"}
      </Button>
      {CANCELLABLE.includes(booking.status) && (
        <Button
          variant="outline"
          className="text-destructive hover:text-destructive"
          onClick={() => setCancelOpen(true)}
        >
          Cancel booking
        </Button>
      )}

      <ConfirmDialog
        open={flagOpen}
        onOpenChange={setFlagOpen}
        title={booking.flagged ? "Update flag" : "Flag this booking?"}
        description="Flags and notes are private: only admins can see them."
        confirmLabel={booking.flagged ? "Remove flag" : "Flag booking"}
        loading={flag.isPending}
        onConfirm={() => flag.mutate()}
      >
        <Textarea
          aria-label="Private note"
          placeholder="Private note (optional), e.g. why this looks suspicious"
          maxLength={500}
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this booking?"
        description="Use this for fraudulent or inappropriate bookings. The customer and the caterer are notified with your reason. This can't be undone."
        confirmLabel="Cancel booking"
        destructive
        loading={cancel.isPending}
        confirmDisabled={reason.trim().length < 5}
        onConfirm={() => cancel.mutate()}
      >
        <Textarea
          aria-label="Reason for cancelling"
          placeholder="Reason (required), shown to the customer and caterer"
          maxLength={300}
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </ConfirmDialog>
    </>
  );
}

export function AdminBookingDetails({ id }: { id: string }) {
  const query = useQuery({
    queryKey: ["booking", id],
    queryFn: () => bookingsApi.get(id),
    refetchInterval: 30_000,
    retry: (count, error) => ![400, 404].includes(getErrorStatus(error) ?? 0) && count < 1,
  });

  const back = (
    <Button
      render={<Link href="/dashboard/admin/bookings" />}
      nativeButton={false}
      variant="ghost"
      className="-ml-3 mb-4"
    >
      <ArrowLeft className="size-4" /> All bookings
    </Button>
  );

  if (query.isPending) return <PageLoader label="Loading booking..." />;
  if (query.isError) {
    return (
      <div>
        {back}
        {[400, 404].includes(getErrorStatus(query.error) ?? 0) ? (
          <EmptyState icon={FileX2} title="Booking not found" />
        ) : (
          <ErrorState onRetry={() => query.refetch()} />
        )}
      </div>
    );
  }

  return (
    <div>
      {back}
      <BookingDetailView booking={query.data} viewer="admin" actions={<AdminActions booking={query.data} />} />
    </div>
  );
}