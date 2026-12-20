import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/Reveal";

const BENEFITS = [
  "Reach customers who are planning real events",
  "Manage packages, menus and bookings from one dashboard",
  "Get paid securely after every completed event",
];

export function PartnerCTA() {
  return (
    <section className="px-6 pb-24">
      <Reveal>
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl">
          <Image src="/hero/corporate.jpg" alt="" fill sizes="100vw" className="object-cover" />
          <div className="bg-navy-dark/85 absolute inset-0" />
          <div className="relative px-8 py-16 text-white sm:px-14 sm:py-20 lg:max-w-3xl">
            <span className="text-coral text-sm font-bold tracking-[0.2em] uppercase">
              For catering businesses
            </span>
            <h2 className="mt-3 text-3xl font-semibold sm:text-5xl">
              Run a catering business? Grow with Mealio.
            </h2>
            <ul className="mt-6 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-white/90">
                  <Check className="text-coral mt-0.5 size-5 shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                render={<Link href="/contact?subject=partner" />}
                nativeButton={false}
                variant="accent"
                size="lg"
              >
                Become a Catering Partner
              </Button>
              <Button
                render={<Link href="/about" />}
                nativeButton={false}
                variant="outline-light"
                size="lg"
              >
                Learn about Mealio
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}