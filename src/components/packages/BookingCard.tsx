"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils";

const MAX_GUESTS = 5000;

export function BookingCard({
  id,
  pricePerPerson,
  minGuests,
}: {
  id: string;
  pricePerPerson: number;
  minGuests: number;
}) {
  const [guests, setGuests] = useState(String(minGuests));
  const count = Number(guests);

  let error: string | null = null;
  if (guests !== "") {
    if (!Number.isInteger(count)) error = "Enter a whole number of guests";
    else if (count < minGuests) error = `This package needs at least ${minGuests} guests`;
    else if (count > MAX_GUESTS) error = "For events above 5,000 guests, please contact us";
  }
  const valid = guests !== "" && !error;

  return (
    <div id="book" className="bg-card scroll-mt-28 rounded-2xl border p-6 shadow-sm">
      <p className="text-muted-foreground text-sm">Price per person</p>
      <p className="text-navy font-heading text-4xl font-semibold">
        {pricePerPerson.toLocaleString("en-US")}{" "}
        <span className="text-base font-normal">BDT</span>
      </p>

      <div className="mt-6 space-y-2">
        <Label htmlFor="guests">Number of guests</Label>
        <Input
          id="guests"
          type="number"
          min={minGuests}
          max={MAX_GUESTS}
          inputMode="numeric"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          aria-invalid={!!error}
          className="h-11"
        />
        {error ? (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        ) : (
          <p className="text-muted-foreground text-xs">Minimum {minGuests} guests</p>
        )}
      </div>

      <div className="bg-accent mt-5 rounded-lg p-4">
        <div className="flex items-center justify-between text-sm">
          <span>Estimated total</span>
          <span className="text-base font-semibold">{valid ? formatPrice(count * pricePerPerson) : "–"}</span>
        </div>
        {valid && (
          <p className="text-muted-foreground mt-1 text-xs">
            {count.toLocaleString("en-US")} guests × {pricePerPerson.toLocaleString("en-US")} BDT
          </p>
        )}
      </div>

      <Button
        render={<Link href={`/book/${id}${valid ? `?guests=${count}` : ""}`} />}
        nativeButton={false}
        variant="accent"
        size="lg"
        className="mt-5 w-full"
      >
        Book This Package
      </Button>

      <ul className="mt-5 space-y-2 text-sm">
        {[
          "No payment needed to request a booking",
          "Pay the full amount only after your event is completed",
          "Fixed price per person, no negotiation",
        ].map((text) => (
          <li key={text} className="flex items-start gap-2">
            <Check className="text-navy mt-0.5 size-4 shrink-0" />
            {text}
          </li>
        ))}
      </ul>

      <p className="text-muted-foreground mt-4 text-xs">
        This is an estimate. The final amount is calculated securely on our server when you submit your
        request.
      </p>
    </div>
  );
}