import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { RefreshErrorState } from "@/components/shared/RefreshErrorState";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/services/public";
import type { Category } from "@/types";
import { Suspense } from "react";

async function CategoryGrid() {
  let categories: Category[];
  try {
    categories = (await getCategories()).data;
  } catch (error) {
    return (
      <RefreshErrorState
        message={error instanceof Error ? error.message : "We couldn't load the categories."}
      />
    );
  }

  if (categories.length === 0) {
    return <EmptyState icon={LayoutGrid} title="No categories yet" />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {categories.map((category, i) => (
        <Reveal key={category._id} delay={i * 0.07} y={24} className="h-full">
          <Link
            href={`/packages?category=${category.slug}`}
            className="group relative block aspect-[3/4] overflow-hidden rounded-xl"
          >
            <Image
              src={category.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="from-navy-dark/90 via-navy-dark/30 absolute inset-0 bg-gradient-to-t to-transparent" />
            <span className="bg-coral text-foreground absolute top-3 right-3 grid size-9 place-items-center rounded-full opacity-0 transition-opacity group-hover:opacity-100">
              <ArrowUpRight className="size-4" />
            </span>
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <h3 className="text-lg leading-tight font-semibold">{category.name}</h3>
              <p className="mt-1 text-xs text-white/75">
                {category.packageCount ?? 0} package{category.packageCount === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

function CategorySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="aspect-[3/4] rounded-xl" />
      ))}
    </div>
  );
}

export function PopularCategories() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading
        eyebrow="Popular categories"
        title="Catering for every kind of celebration"
        description="Pick the occasion and we'll show you the packages built for it."
      />
      <div className="mt-14">
        <Suspense fallback={<CategorySkeleton />}>
          <CategoryGrid />
        </Suspense>
      </div>
    </section>
  );
}