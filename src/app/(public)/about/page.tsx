import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeDollarSign, PartyPopper, ShieldCheck, Wallet } from "lucide-react";
import { StatsBand } from "@/components/home/StatsBand";
import { PageHeader } from "@/components/shared/PageHeader";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description: "Mealio makes it simple to discover, compare and book professional catering for any event.",
};

const VALUES = [
  {
    icon: BadgeDollarSign,
    title: "Transparent pricing",
    text: "Every package has one fixed price per person, so you always know the total before you book.",
  },
  {
    icon: ShieldCheck,
    title: "Verified partners",
    text: "Caterers join through our approval process, so you can book with confidence.",
  },
  {
    icon: Wallet,
    title: "Pay after service",
    text: "You pay the full amount only after your event is delivered. No advances, no partial payments.",
  },
  {
    icon: PartyPopper,
    title: "Made for every event",
    text: "Weddings, birthdays, corporate meetings and family gatherings, all in one place.",
  },
];

const AUDIENCES = [
  {
    title: "For customers",
    points: [
      "Browse complete menus before you decide",
      "Request a booking with your event details",
      "Track your booking from request to completion",
      "Pay securely once your event is done",
    ],
  },
  {
    title: "For caterers",
    points: [
      "List packages with their own menus",
      "Accept or reject requests based on availability",
      "Update event progress from one dashboard",
      "Follow payments and revenue in real time",
    ],
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Mealio"
        description="One place to discover, compare and book professional catering for any occasion."
        crumbs={[{ label: "About Us" }]}
      />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
        <Reveal>
          <span className="text-terracotta text-sm font-bold tracking-[0.2em] uppercase">Our story</span>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
            Booking catering shouldn&rsquo;t take a dozen phone calls
          </h2>
          <div className="text-muted-foreground mt-5 space-y-4 leading-relaxed">
            <p>
              Planning a wedding, a birthday or a company event usually means contacting several caterers,
              comparing menus over chat, negotiating prices and hoping everyone confirms the same date.
            </p>
            <p>
              Mealio brings all of that into one platform. Customers explore packages with clear menus and
              fixed prices, send a booking request, and follow it through to a finished event. Caterers get
              an organized dashboard for their packages, requests and payments.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image
              src="/hero/wedding.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      </section>

      <section className="bg-secondary/50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="What we stand for" title="Built on a few simple principles" />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, i) => (
              <Reveal key={value.title} delay={i * 0.08} className="h-full">
                <div className="bg-card h-full rounded-2xl border p-6">
                  <span className="bg-navy grid size-12 place-items-center rounded-full text-white">
                    <value.icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{value.title}</h3>
                  <p className="text-muted-foreground mt-2 text-sm">{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {AUDIENCES.map((audience, i) => (
            <Reveal key={audience.title} delay={i * 0.1} className="h-full">
              <div className="bg-card h-full rounded-2xl border p-8">
                <h3 className="text-2xl font-semibold">{audience.title}</h3>
                <ul className="mt-5 space-y-3">
                  {audience.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm">
                      <span className="bg-coral mt-1.5 size-2 shrink-0 rounded-full" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Suspense fallback={null}>
        <StatsBand />
      </Suspense>

      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Reveal>
          <h2 className="text-3xl font-semibold sm:text-4xl">Ready to plan your next event?</h2>
          <p className="text-muted-foreground mt-3">
            Explore packages, or tell us about your catering business.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button render={<Link href="/packages" />} nativeButton={false} size="lg" variant="accent">
              Explore Catering Services
            </Button>
            <Button
              render={<Link href="/contact?subject=partner" />}
              nativeButton={false}
              size="lg"
              variant="outline"
            >
              Become a Catering Partner
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}