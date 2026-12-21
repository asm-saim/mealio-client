"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api";
import { bookingsApi } from "@/services/bookings";
import type { BookingStatus } from "@/constants/statuses";

function useRefresh(id: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["bookings"] }),
      queryClient.invalidateQueries({ queryKey: ["booking", id] }),
    ]);
  };
}

export function CancelBookingButton({ id, compact }: { id: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const refresh = useRefresh(id);

  const mutation = useMutation({
    mutationFn: () => bookingsApi.cancel(id),
    onSuccess: async () => {
      toast.success("Booking request cancelled");
      setOpen(false);
      await refresh();
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      setOpen(false);
      await refresh(); // the status may have changed; show the latest
    },
  });

  return (
    <>
      <Button
        variant="outline"
        size={compact ? "sm" : "default"}
        className="text-destructive hover:text-destructive"
        onClick={() => setOpen(true)}
      >
        Cancel request
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel this booking request?"
        description="The caterer will be notified. You can always send a new request later."
        confirmLabel="Yes, cancel request"
        cancelLabel="Keep request"
        destructive
        loading={mutation.isPending}
        onConfirm={() => mutation.mutate()}
      />
    </>
  );
}

export function ManagerBookingActions({ id, compact }: { id: string; compact?: boolean }) {
  const [accepting, setAccepting] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const refresh = useRefresh(id);
  const size = compact ? "sm" : "default";

  const accept = useMutation({
    mutationFn: () => bookingsApi.accept(id),
    onSuccess: async () => {
      toast.success("Booking accepted. The customer has been notified.");
      setAccepting(false);
      await refresh();
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      setAccepting(false);
      await refresh();
    },
  });

  const reject = useMutation({
    mutationFn: () => bookingsApi.reject(id, reason.trim()),
    onSuccess: async () => {
      toast.success("Booking declined. The customer has been notified.");
      setRejecting(false);
      setReason("");
      await refresh();
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      setRejecting(false);
      await refresh();
    },
  });

  return (
    <>
      <Button size={size} onClick={() => setAccepting(true)}>
        Accept
      </Button>
      <Button
        size={size}
        variant="outline"
        className="text-destructive hover:text-destructive"
        onClick={() => setRejecting(true)}
      >
        Reject
      </Button>

      <ConfirmDialog
        open={accepting}
        onOpenChange={setAccepting}
        title="Accept this booking request?"
        description="The booking becomes Confirmed and the customer is notified. No payment is collected at this stage."
        confirmLabel="Accept booking"
        loading={accept.isPending}
        onConfirm={() => accept.mutate()}
      />

      <ConfirmDialog
        open={rejecting}
        onOpenChange={setRejecting}
        title="Reject this booking request?"
        description="The customer will be notified. You can add a short reason."
        confirmLabel="Reject booking"
        destructive
        loading={reject.isPending}
        onConfirm={() => reject.mutate()}
      >
        <Textarea
          aria-label="Reason for rejecting (optional)"
          placeholder="Reason (optional), shown to the customer"
          maxLength={300}
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </ConfirmDialog>
    </>
  );
}


interface EventStep {
  to: "preparation" | "in_progress" | "completed";
  label: string;
  title: string;
  description: string;
  done: string;
}

const EVENT_STEPS: Partial<Record<BookingStatus, EventStep>> = {
  confirmed: {
    to: "preparation",
    label: "Start preparation",
    title: "Start preparing for this event?",
    description: "The customer will be notified that preparation has started.",
    done: "Preparation started. The customer has been notified.",
  },
  preparation: {
    to: "in_progress",
    label: "Mark in progress",
    title: "Mark this event as in progress?",
    description:
      "Use this once the catering service is being provided. The customer will be notified.",
    done: "Event is now in progress. The customer has been notified.",
  },
  in_progress: {
    to: "completed",
    label: "Mark as completed",
    title: "Mark this event as completed?",
    description:
      "Confirm that the catering service was delivered. The customer will be notified and can then pay the full booking amount. This can't be undone.",
    done: "Event completed. The customer can now pay.",
  },
};

export function EventStatusButton({
  id,
  status,
  compact,
}: {
  id: string;
  status: BookingStatus;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const refresh = useRefresh(id);
  const step = EVENT_STEPS[status];

  const mutation = useMutation({
    mutationFn: async () => {
      if (step) await bookingsApi.setStatus(id, step.to);
    },
    onSuccess: async () => {
      toast.success(step?.done ?? "Event updated");
      setOpen(false);
      await refresh();
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      setOpen(false);
      await refresh(); // the status may have changed; show the latest
    },
  });

  if (!step) return null;

  return (
    <>
      <Button
        size={compact ? "sm" : "default"}
        variant={step.to === "completed" ? "accent" : "default"}
        onClick={() => setOpen(true)}
      >
        {step.label}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={step.title}
        description={step.description}
        confirmLabel={step.label}
        loading={mutation.isPending}
        onConfirm={() => mutation.mutate()}
      />
    </>
  );
}