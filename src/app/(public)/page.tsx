import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FeaturedPackages } from "@/components/home/FeaturedPackages";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PartnerCTA } from "@/components/home/PartnerCTA";
import { PopularCategories } from "@/components/home/PopularCategories";
import { StatsBand } from "@/components/home/StatsBand";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyMealio } from "@/components/home/WhyMealio";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PackageGridSkeleton } from "@/components/shared/Skeletons";

export default function HomePage() {
  return (
    <>
      <HeroSlider />

      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHeading
          eyebrow="Featured packages"
          title="Our most loved catering packages"
          description="Fixed prices, complete menus and trusted caterers, ready to book."
        />
        <div className="mt-14">
          <Suspense fallback={<PackageGridSkeleton count={6} />}>
            <FeaturedPackages />
          </Suspense>
        </div>
        <Reveal className="mt-12 text-center">
          <Button render={<Link href="/packages" />} nativeButton={false} size="lg">
            View All Catering Packages
          </Button>
        </Reveal>
      </section>

      <HowItWorks />
      <PopularCategories />
      <WhyMealio />

      <Suspense fallback={null}>
        <StatsBand />
      </Suspense>
      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

      <PartnerCTA />
    </>
  );
}