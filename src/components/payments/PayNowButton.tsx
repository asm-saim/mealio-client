"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { PageLoader, Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api";
import { paymentsApi } from "@/services/payments";

export function PayNowButton({
  bookingId,
  paymentStatus,
  compact,
}: {
  bookingId: string;
  paymentStatus: string;
  compact?: boolean;
}) {
  const queryClient = useQueryClient();
  const [redirecting, setRedirecting] = useState(false);

  // The browser's Back button can restore this page from cache while still "redirecting"
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) setRedirecting(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const mutation = useMutation({
    mutationFn: () => paymentsApi.checkout(bookingId),
    onSuccess: ({ url }) => {
      setRedirecting(true);
      window.location.assign(url);
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      // The status may have changed (for example it was already paid): show the latest
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["booking", bookingId] }),
      ]);
    },
  });

  const busy = mutation.isPending || redirecting;

  return (
    <>
      <Button
        variant="accent"
        size={compact ? "sm" : "default"}
        onClick={() => mutation.mutate()}
        disabled={busy}
      >
        {busy ? <Spinner /> : <CreditCard className="size-4" />}
        {busy ? "Please wait..." : paymentStatus === "pending" ? "Continue payment" : "Pay now"}
      </Button>

      {busy && (
        <div
          role="status"
          aria-live="polite"
          className="bg-background/85 fixed inset-0 z-[100] grid place-items-center backdrop-blur-sm"
        >
          <PageLoader label="Taking you to our secure payment page..." />
        </div>
      )}
    </>
  );
}