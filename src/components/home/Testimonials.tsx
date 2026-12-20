import { Quote, Star } from "lucide-react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getTestimonials } from "@/services/public";
import type { Testimonial } from "@/types";

export async function Testimonials() {
  let reviews: Testimonial[];
  try {
    reviews = (await getTestimonials(3)).data;
  } catch {
    return null;
  }
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading
        eyebrow="Testimonials"
        title="What our customers say"
        description="Real feedback from people who booked their events through Mealio."
      />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {reviews.map((review, i) => (
          <Reveal key={review._id} delay={i * 0.1} className="h-full">
            <figure className="bg-card flex h-full flex-col rounded-2xl border p-6 shadow-sm">
              <Quote className="text-coral size-8" aria-hidden />
              <div className="mt-4 flex gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={
                      s < review.rating ? "fill-coral text-coral size-4" : "text-border size-4"
                    }
                  />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 leading-relaxed">{review.comment}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t pt-4">
                <UserAvatar name={review.customerName} image={review.customerImage} />
                <div>
                  <p className="text-sm font-semibold">{review.customerName}</p>
                  {review.packageName && (
                    <p className="text-muted-foreground text-xs">{review.packageName}</p>
                  )}
                </div>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}