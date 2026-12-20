import { ClipboardList, FileCheck2, PartyPopper, Search } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";

const STEPS = [
  {
    icon: Search,
    title: "Explore catering packages",
    text: "Browse verified packages with fixed per-person prices and complete menus.",
  },
  {
    icon: ClipboardList,
    title: "Submit your event requirements",
    text: "Share your event date, venue, guest count and any special requests.",
  },
  {
    icon: FileCheck2,
    title: "Confirm your quotation",
    text: "The caterer accepts your request and your total is locked in. No payment yet.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy your event",
    text: "Relax while your event is catered, then pay securely once it's completed.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-secondary/50 scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="How Mealio works"
          title="From idea to event in four simple steps"
          description="No phone tag, no price haggling. Just a clear path from browsing to a well-fed celebration."
        />

        <div className="relative mt-16">
          <div
            className="border-coral/50 absolute top-10 right-[12%] left-[12%] hidden border-t-2 border-dashed lg:block"
            aria-hidden
          />
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <Reveal delay={i * 0.1} className="group text-center">
                  <div className="relative mx-auto grid size-20 place-items-center">
                    <span className="bg-navy text-white absolute inset-0 rounded-full transition-transform duration-300 group-hover:scale-110" />
                    <step.icon className="relative size-8 text-white" />
                    <span className="bg-coral text-foreground absolute -top-1 -right-1 grid size-7 place-items-center rounded-full text-xs font-bold">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground mx-auto mt-2 max-w-xs text-sm">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}