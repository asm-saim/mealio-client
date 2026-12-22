import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { MenuSection } from "@/components/packages/MenuSection";
import { formatDateTime, formatEventDate } from "@/lib/date";
import { formatMethod, formatPrice } from "@/lib/utils";
import type { BookingDetail } from "@/types";
import { PaymentBadge, StatusBadge } from "./StatusBadge";
import { StatusTimeline } from "./StatusTimeline";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[160px_1fr] sm:gap-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-card rounded-xl border p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function paymentCopy(
  booking: BookingDetail,
  viewer: "customer" | "manager" | "admin",
) {
  const amount = formatPrice(booking.totalAmount);
  const who = viewer === "customer" ? "You" : "The customer";

  if (booking.status === "rejected" || booking.status === "cancelled") {
    return "No payment is required for this booking.";
  }

  if (booking.paymentStatus === "paid") {
    return `Paid in full (${amount}).`;
  }

  if (booking.paymentStatus === "refunded") {
    return `This payment of ${amount} was refunded.`;
  }

  if (booking.paymentStatus === "pending") {
    return viewer === "customer"
      ? "A payment is in progress. If you left the payment page, use Continue payment to finish."
      : "The customer has started the payment. It will show as Paid once it is confirmed.";
  }

  if (booking.status === "completed") {
    return `The event is completed. The full amount of ${amount} is now due.`;
  }

  return `No payment is needed yet. ${who} will pay the full ${amount} after the caterer marks the event as Completed.`;
}

export function BookingDetailView({
  booking,
  viewer,
  actions,
  paymentAction,
}: {
  booking: BookingDetail;
  viewer: "customer" | "manager" | "admin";
  actions?: React.ReactNode;
  paymentAction?: React.ReactNode;
}) {
  const snap = booking.packageSnapshot;
  const ref = booking._id.slice(-6).toUpperCase();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-sm">Booking #{ref}</p>
          <h1 className="mt-1 text-3xl font-semibold">{snap.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <PaymentBadge
              status={booking.status}
              paymentStatus={booking.paymentStatus}
            />
            <span className="text-muted-foreground text-xs">
              Requested {formatDateTime(booking.createdAt)}
            </span>
          </div>
        </div>

        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>

      {booking.status === "rejected" && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-xl border px-5 py-4 text-sm"
        >
          <p className="font-semibold">
            This request was declined by the caterer.
          </p>
          {booking.rejectionReason && (
            <p className="mt-1">Reason: {booking.rejectionReason}</p>
          )}
        </div>
      )}

      {booking.status === "cancelled" && booking.cancelReason && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-xl border px-5 py-4 text-sm"
        >
          <p className="font-semibold">This booking was cancelled by a Mealio administrator.</p>
          <p className="mt-1">Reason: {booking.cancelReason}</p>
        </div>
      )}

      {viewer === "admin" && booking.flagged && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-semibold">Flagged for review</p>
          {booking.adminNote && <p className="mt-1">Note: {booking.adminNote}</p>}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card title="Event details">
            <dl className="divide-y">
              <Row label="Event type">{booking.eventType}</Row>
              <Row label="Event date">
                {formatEventDate(booking.eventDate)}
              </Row>
              <Row label="Location">{booking.location}</Row>
              <Row label="Number of guests">
                {booking.guestCount.toLocaleString("en-US")}
              </Row>
              <Row label="Special instructions">
                {booking.specialRequirements ?? (
                  <span className="text-muted-foreground font-normal">
                    None provided
                  </span>
                )}
              </Row>
            </dl>
          </Card>

          <Card title="Package">
            <div className="flex gap-4">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={snap.image}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0">
                <p className="text-terracotta text-xs font-bold tracking-wide uppercase">
                  {snap.category}
                </p>
                <h3 className="font-semibold">{snap.name}</h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  {formatPrice(snap.pricePerPerson)} per person · Min{" "}
                  {snap.minGuests} guests
                </p>
                <Link
                  href={`/packages/${booking.packageId}`}
                  className="text-navy mt-2 inline-block text-sm font-medium hover:underline"
                >
                  View current package page
                </Link>
              </div>
            </div>

            <p className="text-muted-foreground mt-4 text-xs">
              The package details and menu below were saved when the booking
              was made, so later changes by the caterer don&rsquo;t affect this
              booking.
            </p>
          </Card>

          <section className="bg-card rounded-xl border p-5">
            <MenuSection items={snap.menuItems} />
          </section>
        </div>

        <div className="space-y-6">
          <Card title="Price summary">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Package price per person
                </dt>
                <dd className="font-medium">
                  {formatPrice(snap.pricePerPerson)}
                </dd>
              </div>

              <div className="flex justify-between">
                <dt className="text-muted-foreground">Number of guests</dt>
                <dd className="font-medium">
                  {booking.guestCount.toLocaleString("en-US")}
                </dd>
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <dt className="font-semibold">Total booking amount</dt>
                <dd className="text-navy text-xl font-bold">
                  {formatPrice(booking.totalAmount)}
                </dd>
              </div>
            </dl>

            <p className="text-muted-foreground mt-3 text-xs">
              {booking.guestCount.toLocaleString("en-US")} ×{" "}
              {snap.pricePerPerson.toLocaleString("en-US")} BDT, calculated by
              our server.
            </p>
          </Card>

          <Card title="Payment">
            <PaymentBadge
              status={booking.status}
              paymentStatus={booking.paymentStatus}
            />

            <p className="text-muted-foreground mt-3 text-sm">
              {paymentCopy(booking, viewer)}
            </p>

            {booking.payment && booking.payment.status !== "failed" && (
              <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Transaction ID</dt>
                  <dd className="text-right font-mono text-xs break-all">
                    {booking.payment.transactionId}
                  </dd>
                </div>

                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Method</dt>
                  <dd className="font-medium">
                    {formatMethod(
                      booking.payment.method,
                      booking.payment.methodDetail,
                    )}
                  </dd>
                </div>

                {booking.payment.paidAt && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Paid on</dt>
                    <dd className="font-medium">
                      {formatDateTime(booking.payment.paidAt)}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {booking.payment?.receiptUrl && (
              <a
                href={booking.payment.receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-navy mt-3 inline-block text-sm font-medium hover:underline"
              >
                View receipt
              </a>
            )}

            {paymentAction && <div className="mt-4">{paymentAction}</div>}
          </Card>

          <Card title="Progress">
            <StatusTimeline
              status={booking.status}
              history={booking.statusHistory}
            />
          </Card>

          {viewer !== "manager" && booking.manager && (
            <Card title={viewer === "customer" ? "Your caterer" : "Caterer"}>
              <p className="font-semibold">
                {booking.manager.businessName}
              </p>

              <ul className="text-muted-foreground mt-2 space-y-1.5 text-sm">
                {booking.manager.address && (
                  <li className="flex gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0" />
                    {booking.manager.address}
                  </li>
                )}

                {booking.manager.phone && (
                  <li className="flex gap-2">
                    <Phone className="mt-0.5 size-4 shrink-0" />
                    <a
                      href={`tel:${booking.manager.phone}`}
                      className="hover:underline"
                    >
                      {booking.manager.phone}
                    </a>
                  </li>
                )}
              </ul>
            </Card>
          )}

          {viewer !== "customer" && (
            <Card title="Customer">
              <p className="font-semibold">{booking.customerName}</p>

              <ul className="text-muted-foreground mt-2 space-y-1.5 text-sm">
                <li className="flex gap-2">
                  <Mail className="mt-0.5 size-4 shrink-0" />
                  <a
                    href={`mailto:${booking.customerEmail}`}
                    className="break-all hover:underline"
                  >
                    {booking.customerEmail}
                  </a>
                </li>

                <li className="flex gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0" />
                  <a
                    href={`tel:${booking.contactPhone}`}
                    className="hover:underline"
                  >
                    {booking.contactPhone}
                  </a>
                </li>
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}