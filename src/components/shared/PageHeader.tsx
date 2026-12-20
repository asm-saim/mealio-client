import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHeader({
  title,
  description,
  crumbs = [],
}: {
  title: string;
  description?: string;
  crumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="bg-navy relative overflow-hidden text-white">
      <div className="bg-coral/20 absolute -top-24 -right-16 size-72 rounded-full blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-6 py-14 sm:py-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/70">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-1.5">
              <ChevronRight className="size-3.5" />
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-white">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-white">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-lg text-white/80">{description}</p>}
      </div>
    </section>
  );
}