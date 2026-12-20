import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Users, UtensilsCrossed, Wallet } from "lucide-react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { BookingCard } from "@/components/packages/BookingCard";
import { MenuSection } from "@/components/packages/MenuSection";
import { PackageGallery } from "@/components/packages/PackageGallery";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { ApiRequestError, getPackage } from "@/services/public";

type Props = { params: Promise<{ id: string }> };

async function loadPackage(id: string) {
  try {
    return (await getPackage(id)).data;
  } catch (error) {
    // Bad id or hidden/deleted package -> the custom 404 page
    if (error instanceof ApiRequestError && (error.status === 404 || error.status === 400)) {
      notFound();
    }
    throw error; // anything else -> error.tsx
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const pkg = (await getPackage(id)).data;
    return {
      title: pkg.name,
      description: pkg.description.slice(0, 155),
      openGraph: { images: [pkg.image] },
    };
  } catch {
    return { title: "Catering Package" };
  }
}

export default async function PackageDetailsPage({ params }: Props) {
  const { id } = await params;
  const pkg = await loadPackage(id);
  const images = [...new Set([pkg.image, ...pkg.gallery])];

  const facts = [
    { icon: Wallet, label: "Price per person", value: formatPrice(pkg.pricePerPerson) },
    { icon: Users, label: "Minimum guests", value: `${pkg.minGuests} guests` },
    { icon: UtensilsCrossed, label: "Menu items", value: `${pkg.menuItems.length} items` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        {" / "}
        <Link href="/packages" className="hover:text-foreground">
          Catering Services
        </Link>
        {" / "}
        <span className="text-foreground">{pkg.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-12">
          <PackageGallery images={images} alt={pkg.name} />

          <header>
            {pkg.category && (
              <Link
                href={`/packages?category=${pkg.category.slug}`}
                className="bg-accent text-accent-foreground hover:bg-coral inline-block rounded-full px-3 py-1 text-xs font-semibold transition-colors"
              >
                {pkg.category.name}
              </Link>
            )}
            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{pkg.name}</h1>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed">{pkg.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-card flex items-center gap-3 rounded-xl border p-4">
                  <span className="bg-accent text-navy grid size-10 shrink-0 place-items-center rounded-full">
                    <fact.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-muted-foreground text-xs">{fact.label}</p>
                    <p className="text-sm font-semibold">{fact.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <Button
              render={<a href="#book" />}
              nativeButton={false}
              variant="accent"
              size="lg"
              className="mt-6 w-full lg:hidden"
            >
              Book This Package
            </Button>
          </header>

          <MenuSection items={pkg.menuItems} />

          {pkg.additionalInfo && (
            <section aria-labelledby="info-heading">
              <h2 id="info-heading" className="text-2xl font-semibold">
                Additional information
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">{pkg.additionalInfo}</p>
            </section>
          )}

          {pkg.manager && (
            <section aria-labelledby="caterer-heading">
              <h2 id="caterer-heading" className="text-2xl font-semibold">
                About the caterer
              </h2>
              <div className="bg-card mt-4 flex gap-4 rounded-xl border p-5">
                <UserAvatar
                  name={pkg.manager.businessName}
                  image={pkg.manager.businessImage}
                  className="size-16"
                />
                <div>
                  <h3 className="text-lg font-semibold">{pkg.manager.businessName}</h3>
                  {pkg.manager.businessDescription && (
                    <p className="text-muted-foreground mt-1 text-sm">{pkg.manager.businessDescription}</p>
                  )}
                  {pkg.manager.address && (
                    <p className="text-muted-foreground mt-3 flex items-center gap-2 text-sm">
                      <MapPin className="text-terracotta size-4 shrink-0" />
                      {pkg.manager.address}
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>

        <aside>
          <div className="lg:sticky lg:top-28">
            <BookingCard id={pkg._id} pricePerPerson={pkg.pricePerPerson} minGuests={pkg.minGuests} />
          </div>
        </aside>
      </div>
    </div>
  );
}