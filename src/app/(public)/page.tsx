import { HeroSlider } from "@/components/home/HeroSlider";
import { Reveal } from "@/components/shared/Reveal";

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      {/* Temporary block so you can test the scroll behavior. Part 8 replaces it. */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <Reveal>
          <h2 className="text-4xl font-semibold">Featured packages go here</h2>
        </Reveal>
      </section>
      <div className="h-[60vh]" />
    </>
  );
}