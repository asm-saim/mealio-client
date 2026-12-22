"use client";

import { useQuery } from "@tanstack/react-query";
import { FileX2 } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorStatus } from "@/lib/api";
import type { PackageFormValues } from "@/lib/validations/package";
import { managerPackagesApi } from "@/services/managerPackages";
import type { ManagerPackageDoc } from "@/types";
import { PackageForm } from "./PackageForm";

function toFormValues(doc: ManagerPackageDoc): Partial<PackageFormValues> {
  return {
    name: doc.name,
    categoryId: doc.categoryId,
    description: doc.description,
    image: doc.image,
    gallery: doc.gallery ?? [],
    pricePerPerson: doc.pricePerPerson,
    minGuests: doc.minGuests,
    visibility: doc.visibility,
    additionalInfo: doc.additionalInfo ?? "",
    menuItems: doc.menuItems.map((item) => ({
      _id: item._id,
      name: item.name,
      description: item.description,
      category: item.category,
      image: item.image,
    })),
  };
}

export function EditPackage({ id, backHref }: { id: string; backHref?: string }) {
  const query = useQuery({
    // Separate, never-cached key: the form must always start from fresh data
    queryKey: ["manager-package", id, "edit"],
    queryFn: () => managerPackagesApi.get(id),
    staleTime: 0,
    gcTime: 0,
    retry: (count, error) => ![400, 404].includes(getErrorStatus(error) ?? 0) && count < 1,
  });

  if (query.isPending) return <Skeleton className="h-96 w-full rounded-xl" />;

  if (query.isError) {
    return [400, 404].includes(getErrorStatus(query.error) ?? 0) ? (
      <EmptyState
        icon={FileX2}
        title="Package not found"
        description="This package doesn't exist, or it isn't one of your packages."
      />
    ) : (
      <ErrorState onRetry={() => query.refetch()} />
    );
  }

  return (
    <PackageForm
      mode="edit"
      packageId={id}
      defaultValues={toFormValues(query.data)}
      backHref={backHref}
    />
  );
}