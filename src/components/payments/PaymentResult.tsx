"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { CheckCircle2, Clock, ExternalLink, TriangleAlert, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PayNowButton } from "@/components/payments/PayNowButton";
import { PageLoader } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api";
import { formatMethod, formatPrice } from "@/lib/utils";
import { paymentsApi } from "@/services/payments";

const MAX_POLLS = 12;

function Shell({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-2xl border p-8 text-center shadow-sm">
      {icon}
      <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
      {children}
    </div>
  );
}

export function PaymentResult({ sessionId }: { sessionId?: string }) {
  const queryClient = useQueryClient();
  const queryKey = ["payment-verify", sessionId] as const;

  const query = useQuery({
    queryKey,
    queryFn: () => paymentsApi.verify(sessionId!),
    enabled: Boolean(sessionId),
    retry: false,
    staleTime: 0,
    // The payment can take a moment to be confirmed: check again every few seconds
    refetchInterval: (q) =>
      q.state.data?.status === "processing" && q.state.dataUpdateCount < MAX_POLLS ? 2500 : false,
  });
  const result = query.data;

  useEffect(() => {
    if (result?.status !== "paid") return;
    toast.success("Payment successful. Thank you!");
    for (const key of ["bookings", "booking", "payments", "notifications"]) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  }, [result?.status, queryClient]);

  if (!sessionId) {
    return (
      <Shell icon={<TriangleAlert className="text-destructive mx-auto size-14" />} title="Missing payment details">
        <p className="text-muted-foreground mt-2">We couldn&rsquo;t find a payment to confirm.</p>
        <Button render={<Link href="/dashboard/customer/bookings" />} nativeButton={false} className="mt-6">
          Go to my bookings
        </Button>
      </Shell>
    );
  }

  if (query.isPending) {
    return (
      <div>
        <PageLoader label="Confirming your payment. Please don't close this page..." />
      </div>
    );
  }

  if (query.isError || !result) {
    return (
      <Shell icon={<TriangleAlert className="text-destructive mx-auto size-14" />} title="We couldn't confirm your payment">
        <p className="text-muted-foreground mt-2">{getErrorMessage(query.error)}</p>
        <p className="text-muted-foreground mt-2 text-sm">
          If you were charged, don&rsquo;t pay again. Your booking will update automatically once the payment is confirmed.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => query.refetch()}>Try again</Button>
          <Button render={<Link href="/dashboard/customer/bookings" />} nativeButton={false} variant="outline">
            My bookings
          </Button>
        </div>
      </Shell>
    );
  }

  const bookingHref = `/dashboard/customer/bookings/${result.bookingId}`;

  if (result.status === "paid") {
    return (
      <Shell
        icon={
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            <CheckCircle2 className="mx-auto size-16 text-emerald-600" />
          </motion.div>
        }
        title="Payment successful"
      >
        <p className="text-muted-foreground mt-2">Thank you! Your catering booking is now fully paid.</p>

        <dl className="bg-muted/50 mt-6 space-y-3 rounded-xl p-5 text-left text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Amount paid</dt>
            <dd className="text-lg font-bold">{formatPrice(result.amount)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="font-mono text-xs break-all">{result.transactionId}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Method</dt>
            <dd className="font-medium">{formatMethod(result.method ?? "card", result.methodDetail)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button render={<Link href={bookingHref} />} nativeButton={false}>
            View booking
          </Button>
          {result.receiptUrl && (
            <Button
              render={<a href={result.receiptUrl} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
              variant="outline"
            >
              <ExternalLink className="size-4" /> Receipt
            </Button>
          )}
          <Button render={<Link href="/dashboard/customer/payments" />} nativeButton={false} variant="outline">
            Payment history
          </Button>
        </div>
      </Shell>
    );
  }

  if (result.status === "processing") {
    const pollCount = queryClient.getQueryState(queryKey)?.dataUpdateCount ?? 0;
    const gaveUp = pollCount >= MAX_POLLS;
    return (
      <Shell icon={<Clock className="text-terracotta mx-auto size-14" />} title="Your payment is processing">
        <p className="text-muted-foreground mt-2">
          {gaveUp
            ? "It's taking longer than usual. You don't need to pay again: we'll notify you as soon as it's confirmed."
            : "We're waiting for confirmation from the payment provider. This usually takes a few seconds."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => query.refetch()} variant={gaveUp ? "default" : "outline"}>
            Check again
          </Button>
          <Button render={<Link href={bookingHref} />} nativeButton={false} variant="outline">
            View booking
          </Button>
        </div>
      </Shell>
    );
  }

  if (result.status === "incomplete") {
    return (
      <Shell icon={<Clock className="text-terracotta mx-auto size-14" />} title="Payment not completed yet">
        <p className="text-muted-foreground mt-2">You haven&rsquo;t finished paying. No money has been taken.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <PayNowButton bookingId={result.bookingId} paymentStatus="pending" />
          <Button render={<Link href={bookingHref} />} nativeButton={false} variant="outline">
            View booking
          </Button>
        </div>
      </Shell>
    );
  }

  if (result.status === "refunded") {
    return (
      <Shell icon={<CheckCircle2 className="text-navy mx-auto size-14" />} title="This payment was refunded">
        <p className="text-muted-foreground mt-2">The payment of {formatPrice(result.amount)} has been refunded.</p>
        <Button render={<Link href={bookingHref} />} nativeButton={false} className="mt-6">
          View booking
        </Button>
      </Shell>
    );
  }

  return (
    <Shell icon={<XCircle className="text-destructive mx-auto size-14" />} title="Payment session expired">
      <p className="text-muted-foreground mt-2">This payment page is no longer valid. You haven&rsquo;t been charged.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <PayNowButton bookingId={result.bookingId} paymentStatus="unpaid" />
        <Button render={<Link href={bookingHref} />} nativeButton={false} variant="outline">
          View booking
        </Button>
      </div>
    </Shell>
  );
}