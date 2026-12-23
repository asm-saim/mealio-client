"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage, getFieldErrors } from "@/lib/api";
import { addDaysISO, todayInDhaka } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import {
  EVENT_TYPES,
  makeBookingSchema,
  type BookingFormValues,
} from "@/lib/validations/booking";
import { bookingsApi } from "@/services/bookings";
import type { PackageDetail } from "@/types";

const FIELDS: (keyof BookingFormValues)[] = [
  "eventType",
  "eventDate",
  "location",
  "guestCount",
  "contactPhone",
  "specialRequirements",
];

export function BookingForm({
  pkg,
  defaultGuests,
  defaultPhone,
}: {
  pkg: PackageDetail;
  defaultGuests?: number;
  defaultPhone?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(() => makeBookingSchema(pkg.minGuests), [pkg.minGuests]);
  const minDate = addDaysISO(todayInDhaka(), 1);
  const maxDate = addDaysISO(todayInDhaka(), 730);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      eventDate: "",
      location: "",
      guestCount:
        defaultGuests && defaultGuests >= pkg.minGuests ? defaultGuests : pkg.minGuests,
      contactPhone: defaultPhone ?? "",
      specialRequirements: "",
    },
    mode: "onTouched",
  });

  const guests = useWatch({ control, name: "guestCount" });
  const estimate =
    Number.isInteger(guests) && guests >= pkg.minGuests && guests <= 5000
      ? guests * pkg.pricePerPerson
      : null;

  const onSubmit = async (values: BookingFormValues) => {
    setServerError(null);
    try {
      const booking = await bookingsApi.create({
        packageId: pkg._id,
        ...values,
        specialRequirements: values.specialRequirements || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast.success("Booking request sent! The caterer will review it shortly.");
      router.push(`/dashboard/customer/bookings/${booking._id}`);
    } catch (error) {
      const fieldErrors = getFieldErrors(error).filter((e) =>
        FIELDS.includes(e.field as keyof BookingFormValues)
      );
      if (fieldErrors.length) {
        fieldErrors.forEach((e) =>
          setError(e.field as keyof BookingFormValues, { message: e.message })
        );
        toast.error("Please fix the highlighted fields");
        return;
      }
      const message = getErrorMessage(error, "We couldn't send your request. Please try again.");
      setServerError(message);
      toast.error(message);
    }
  };

  const selectClass =
    "border-input bg-background h-11 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="bg-card space-y-6 rounded-2xl border p-6 shadow-sm sm:p-8"
      >
        <div>
          <h2 className="text-2xl font-semibold">Event details</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            No payment is needed now. You&rsquo;ll pay after your event is completed.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="bg-destructive/10 text-destructive border-destructive/20 rounded-lg border px-4 py-3 text-sm"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="eventType" label="Event type" error={errors.eventType?.message}>
            <select
              id="eventType"
              defaultValue=""
              aria-invalid={!!errors.eventType}
              className={selectClass}
              {...register("eventType")}
            >
              <option value="" disabled>
                Select event type
              </option>
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field id="eventDate" label="Event date" error={errors.eventDate?.message}>
            <Input
              id="eventDate"
              type="date"
              min={minDate}
              max={maxDate}
              className="h-11"
              aria-invalid={!!errors.eventDate}
              {...register("eventDate")}
            />
          </Field>
        </div>

        <Field
          id="location"
          label="Event location"
          error={errors.location?.message}
          hint="Full address where the food should be served."
        >
          <Input
            id="location"
            autoComplete="street-address"
            placeholder="House, road, area, city"
            className="h-11"
            aria-invalid={!!errors.location}
            {...register("location")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="guestCount"
            label="Number of guests"
            error={errors.guestCount?.message}
            hint={`Minimum ${pkg.minGuests} guests`}
          >
            <Input
              id="guestCount"
              type="number"
              inputMode="numeric"
              min={pkg.minGuests}
              max={5000}
              className="h-11"
              aria-invalid={!!errors.guestCount}
              {...register("guestCount", { valueAsNumber: true })}
            />
          </Field>

          <Field
            id="contactPhone"
            label="Contact number"
            error={errors.contactPhone?.message}
            hint="The caterer may call to confirm details."
          >
            <Input
              id="contactPhone"
              type="tel"
              autoComplete="tel"
              placeholder="01712345678"
              className="h-11"
              aria-invalid={!!errors.contactPhone}
              {...register("contactPhone")}
            />
          </Field>
        </div>

        <Field
          id="specialRequirements"
          label="Special requirements"
          optional
          error={errors.specialRequirements?.message}
        >
          <Textarea
            id="specialRequirements"
            rows={4}
            placeholder="Allergies, dietary needs, serving time, setup preferences..."
            aria-invalid={!!errors.specialRequirements}
            {...register("specialRequirements")}
          />
        </Field>

        <Button type="submit" variant="accent" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Sending request..." : "Send booking request"}
        </Button>
      </form>

      <aside>
        <div className="bg-card overflow-hidden rounded-2xl border shadow-sm lg:sticky lg:top-28">
          <div className="relative aspect-[16/9]">
            <Image
              src={pkg.image}
              alt={pkg.name}
              fill
              sizes="(min-width: 1024px) 380px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-4 p-6">
            <div>
              {pkg.category && (
                <p className="text-terracotta text-xs font-bold tracking-wide uppercase">
                  {pkg.category.name}
                </p>
              )}
              <h3 className="text-xl font-semibold">{pkg.name}</h3>
              {pkg.manager && (
                <p className="text-muted-foreground mt-1 text-sm">by {pkg.manager.businessName}</p>
              )}
            </div>

            <dl className="space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Price per person</dt>
                <dd className="font-medium">{formatPrice(pkg.pricePerPerson)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Guests</dt>
                <dd className="font-medium">
                  {Number.isInteger(guests) ? guests.toLocaleString("en-US") : "–"}
                </dd>
              </div>
            </dl>

            <div className="bg-accent rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Estimated total</span>
                <span className="text-navy text-xl font-bold">
                  {estimate !== null ? formatPrice(estimate) : "–"}
                </span>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                The final amount is calculated securely on our server when you submit.
              </p>
            </div>

            <Button
              render={<Link href={`/packages/${pkg._id}`} />}
              nativeButton={false}
              variant="outline"
              className="w-full"
            >
              View package menu
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}