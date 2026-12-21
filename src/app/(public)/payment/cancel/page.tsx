import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment cancelled" };

const first = (value?: string | string[]) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = first((await searchParams).booking);
  const bookingId = raw && /^[a-f0-9]{24}$/i.test(raw) ? raw : undefined;

  await requireRole(["customer"], `/payment/cancel${bookingId ? `?booking=${bookingId}` : ""}`);

  const bookingHref = bookingId
    ? `/dashboard/customer/bookings/${bookingId}`
    : "/dashboard/customer/bookings";

  return (
    <section className="mx-auto max-w-xl px-6 py-16">
      <div className="bg-card rounded-2xl border p-8 text-center shadow-sm">
        <XCircle className="text-terracotta mx-auto size-14" />
        <h1 className="mt-4 text-3xl font-semibold">Payment cancelled</h1>
        <p className="text-muted-foreground mt-2">
          No money was taken from your account. You can come back and pay whenever you&rsquo;re ready.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button render={<Link href={bookingHref} />} nativeButton={false}>
            Back to booking
          </Button>
          <Button render={<Link href="/dashboard/customer/bookings" />} nativeButton={false} variant="outline">
            All bookings
          </Button>
        </div>
      </div>
    </section>
  );
}