import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { BookingForm } from "@/components/booking/BookingForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { getDashboardPath } from "@/constants/routes";
import { requireUser } from "@/lib/session";
import { ApiRequestError, getPackage } from "@/services/public";

export const metadata: Metadata = { title: "Book a package" };

type Props = {
  params: Promise<{ packageId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookPackagePage({ params, searchParams }: Props) {
  const { packageId } = await params;
  const sp = await searchParams;

  const rawGuests = Array.isArray(sp.guests) ? sp.guests[0] : sp.guests;
  const guests = Number(rawGuests);
  const validGuests = Number.isInteger(guests) && guests > 0 ? guests : undefined;

  // Logged-out visitors go to login and return here (with their guest count) afterwards
  const session = await requireUser(`/book/${packageId}${validGuests ? `?guests=${validGuests}` : ""}`);
  const user = session.user as { role?: string; phone?: string | null };

  let pkg;
  try {
    pkg = (await getPackage(packageId)).data;
  } catch (error) {
    if (error instanceof ApiRequestError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }

  if (user.role !== "customer") {
    return (
      <>
        <PageHeader title="Book this package" crumbs={[{ label: "Catering Services", href: "/packages" }]} />
        <div className="mx-auto max-w-2xl px-6 py-16">
          <EmptyState
            icon={ShieldAlert}
            title="Only customer accounts can book"
            description="You're signed in with a caterer or admin account. Sign in with a customer account to request a booking."
            action={
              <Button render={<Link href={getDashboardPath(user.role)} />} nativeButton={false}>
                Go to my dashboard
              </Button>
            }
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Request a booking"
        description={`You're booking "${pkg.name}". Fill in your event details and the caterer will review them.`}
        crumbs={[
          { label: "Catering Services", href: "/packages" },
          { label: pkg.name, href: `/packages/${pkg._id}` },
          { label: "Book" },
        ]}
      />
      <BookingForm pkg={pkg} defaultGuests={validGuests} defaultPhone={user.phone ?? ""} />
    </>
  );
}