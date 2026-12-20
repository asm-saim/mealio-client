import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/shared/PageHeader";
import { Reveal } from "@/components/shared/Reveal";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Contact Us",
  description: "Questions about a booking, or want to become a catering partner? Get in touch with Mealio.",
};

const INFO = [
  { icon: MapPin, label: "Address", value: "Dhaka, Bangladesh" },
  { icon: Phone, label: "Phone", value: "+880 1000 000000", href: "tel:+8801000000000" },
  { icon: Mail, label: "Email", value: "hello@mealio.com", href: "mailto:hello@mealio.com" },
  { icon: Clock, label: "Hours", value: "Open daily, 8:00 am – 10:00 pm" },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact Us"
        description="Have a question about a booking or want to join as a catering partner? We'd love to hear from you."
        crumbs={[{ label: "Contact" }]}
      />

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {INFO.map((item, i) => (
            <Reveal key={item.label} delay={i * 0.07}>
              <div className="bg-card flex items-center gap-4 rounded-xl border p-5">
                <span className="bg-accent text-navy grid size-12 shrink-0 place-items-center rounded-full">
                  <item.icon className="size-5" />
                </span>
                <div>
                  <p className="text-muted-foreground text-xs">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} className="font-semibold hover:underline">
                      {item.value}
                    </a>
                  ) : (
                    <p className="font-semibold">{item.value}</p>
                  )}
                </div>
              </div>
            </Reveal>
          ))}

          <div className="bg-navy rounded-xl p-6 text-white">
            <h2 className="text-xl font-semibold">Are you a caterer?</h2>
            <p className="mt-2 text-sm text-white/80">
              Choose &ldquo;Become a catering partner&rdquo; as the subject and tell us about your business.
              Partner accounts are approved by our team.
            </p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm sm:p-8 lg:col-span-3">
          <h2 className="text-2xl font-semibold">Send us a message</h2>
          <div className="mt-6">
            <Suspense fallback={<Skeleton className="h-96 w-full" />}>
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}