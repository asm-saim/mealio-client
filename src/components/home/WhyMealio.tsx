import Image from "next/image";
import { BadgeDollarSign, CalendarCheck, Layers, Lock, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";

const REASONS = [
  {
    icon: ShieldCheck,
    title: "Verified Catering Partners",
    text: "Every caterer is approved by our team before they can list a package.",
  },
  {
    icon: Layers,
    title: "Flexible Catering Packages",
    text: "Packages for weddings, corporate events, birthdays and more, each with a full menu.",
  },
  {
    icon: BadgeDollarSign,
    title: "Transparent Pricing",
    text: "One fixed price per person. Your total is simply guests × price, with no haggling.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    text: "Request, track and manage every booking from one simple dashboard.",
  },
  {
    icon: Lock,
    title: "Secure Online Payments",
    text: "Pay the full amount after your event, through a verified payment gateway.",
  },
];

export function WhyMealio() {
  return (
    <section className="bg-secondary/50 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
            <Image
              src="/hero/family.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="bg-card absolute -right-2 -bottom-6 max-w-[260px] rounded-2xl border p-5 shadow-xl sm:right-6">
            <p className="text-navy font-heading text-3xl font-semibold">Pay after service</p>
            <p className="text-muted-foreground mt-1 text-sm">
              You only pay once your event has been delivered.
            </p>
          </div>
        </Reveal>

        <div>
          <SectionHeading
            align="left"
            eyebrow="Why choose Mealio?"
            title="Catering without the guesswork"
            description="Everything you need to book with confidence, in one place."
          />
          <ul className="mt-10 space-y-6">
            {REASONS.map((reason, i) => (
              <li key={reason.title}>
                <Reveal delay={i * 0.07} className="flex gap-4">
                  <span className="bg-navy grid size-12 shrink-0 place-items-center rounded-full text-white">
                    <reason.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{reason.title}</h3>
                    <p className="text-muted-foreground text-sm">{reason.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}