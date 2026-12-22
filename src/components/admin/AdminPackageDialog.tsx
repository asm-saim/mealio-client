"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { MenuSection } from "@/components/packages/MenuSection";
import { ErrorState } from "@/components/shared/ErrorState";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils";
import { managerPackagesApi } from "@/services/managerPackages";
import type { AdminPackageRow } from "@/types";

export function AdminPackageDialog({
  pkg,
  open,
  onOpenChange,
}: {
  pkg: AdminPackageRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const query = useQuery({
    queryKey: ["manager-package", pkg._id],
    queryFn: () => managerPackagesApi.get(pkg._id),
    enabled: open,
  });
  const doc = query.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{pkg.name}</DialogTitle>
          <DialogDescription>
            {pkg.category?.name ?? "No category"} · by {pkg.managerName ?? "Unknown caterer"}
          </DialogDescription>
        </DialogHeader>

        {query.isPending ? (
          <Skeleton className="h-72 w-full" />
        ) : query.isError || !doc ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {[doc.image, ...(doc.gallery ?? [])].map((src, i) => (
                <div
                  key={src}
                  className={`relative overflow-hidden rounded-lg ${i === 0 ? "col-span-3 aspect-[16/9] sm:col-span-2 sm:row-span-2" : "aspect-[4/3]"}`}
                >
                  <Image src={src} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
                </div>
              ))}
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Price per person</dt>
                <dd className="font-semibold">{formatPrice(doc.pricePerPerson)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Minimum guests</dt>
                <dd className="font-semibold">{doc.minGuests}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Visibility</dt>
                <dd className="font-semibold capitalize">{doc.visibility}</dd>
              </div>
            </dl>

            <p className="text-muted-foreground text-sm leading-relaxed">{doc.description}</p>
            {doc.additionalInfo && (
              <div>
                <h3 className="font-semibold">Additional information</h3>
                <p className="text-muted-foreground mt-1 text-sm">{doc.additionalInfo}</p>
              </div>
            )}
            <MenuSection items={doc.menuItems} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}