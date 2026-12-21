"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  Eye,
  EyeOff,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { FilterTabs } from "@/components/booking/ListParts";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { getErrorMessage } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { managerPackagesApi, type PackageStatusFilter } from "@/services/managerPackages";
import type { ManagerPackageRow } from "@/types";
import { PackageMenuDialog } from "./PackageMenuDialog";

const FILTERS: { value: PackageStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "hidden", label: "Hidden" },
];

function VisibilityBadge({ visibility }: { visibility: ManagerPackageRow["visibility"] }) {
  const published = visibility === "published";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        published
          ? "border-emerald-200 bg-emerald-100 text-emerald-900"
          : "border-slate-200 bg-slate-100 text-slate-700"
      )}
    >
      {published ? "Published" : "Hidden"}
    </span>
  );
}

function PackageActions({
  pkg,
  onDeleted,
}: {
  pkg: ManagerPackageRow;
  onDeleted?: () => void;
}) {
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const published = pkg.visibility === "published";

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["manager-packages"] });

  const toggle = useMutation({
    mutationFn: () => managerPackagesApi.setVisibility(pkg._id, published ? "hidden" : "published"),
    onSuccess: async () => {
      toast.success(published ? "Package hidden from customers" : "Package is now published");
      await refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: () => managerPackagesApi.remove(pkg._id),
    onSuccess: async () => {
      toast.success("Package deleted");
      setDeleting(false);
      onDeleted?.();
      await refresh();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setDeleting(false);
    },
  });

  return (
    <div className="flex justify-end gap-2">
      <Button
        render={<Link href={`/dashboard/manager/packages/${pkg._id}/edit`} />}
        nativeButton={false}
        variant="outline"
        size="sm"
      >
        Edit
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`More actions for ${pkg.name}`}
          className="hover:bg-muted grid size-8 place-items-center rounded-md border outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onClick={() => setMenuOpen(true)}>
            <UtensilsCrossed className="size-4" /> View menu
          </DropdownMenuItem>
          {published && (
            <DropdownMenuItem render={<Link href={`/packages/${pkg._id}`} target="_blank" />}>
              <ExternalLink className="size-4" /> View on website
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => toggle.mutate()} disabled={toggle.isPending}>
            {published ? (
              <>
                <EyeOff className="size-4" /> Hide from customers
              </>
            ) : (
              <>
                <Eye className="size-4" /> Publish
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setDeleting(true)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <PackageMenuDialog id={pkg._id} name={pkg.name} open={menuOpen} onOpenChange={setMenuOpen} />

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete "${pkg.name}"?`}
        description="It will be removed from the website. Existing bookings keep their own copy of the package details, so booking history is not affected. A package with active bookings can't be deleted."
        confirmLabel="Delete package"
        destructive
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}

function makeColumns(onDeleted: () => void): Column<ManagerPackageRow>[] {
  return [
    {
      key: "package",
      header: "Package",
      cell: (pkg) => (
        <div className="flex items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
            <Image src={pkg.image} alt="" fill sizes="56px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="line-clamp-1 font-medium">{pkg.name}</p>
            <p className="text-muted-foreground text-xs">{pkg.category?.name ?? "No category"}</p>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price / person",
      align: "right",
      className: "font-medium whitespace-nowrap",
      cell: (pkg) => formatPrice(pkg.pricePerPerson),
    },
    { key: "guests", header: "Min guests", align: "right", cell: (pkg) => pkg.minGuests },
    { key: "items", header: "Menu items", align: "right", cell: (pkg) => pkg.menuItemCount },
    {
      key: "status",
      header: "Status",
      cell: (pkg) => <VisibilityBadge visibility={pkg.visibility} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (pkg) => <PackageActions pkg={pkg} onDeleted={onDeleted} />,
    },
  ];
}

export function ManagerPackages() {
  const [status, setStatus] = useState<PackageStatusFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search.trim(), 400);

  const query = useQuery({
    queryKey: ["manager-packages", status, debouncedSearch, page],
    queryFn: () =>
      managerPackagesApi.list({ status, search: debouncedSearch || undefined, page, limit: 10 }),
    placeholderData: keepPreviousData,
  });

  // Deleting the last item on a page leaves it empty: step back one page
  const handleDeleted = () => {
    if (query.data?.data.length === 1 && page > 1) setPage((p) => p - 1);
  };

  const noFilters = status === "all" && !debouncedSearch;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterTabs
          value={status}
          options={FILTERS}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <div className="relative w-full md:w-72">
          <label htmlFor="package-search" className="sr-only">
            Search your packages
          </label>
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            id="package-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by package name..."
            className="h-10 pl-9"
          />
        </div>
      </div>

      <DataTable
        columns={makeColumns(handleDeleted)}
        rows={query.data?.data}
        getRowKey={(pkg) => pkg._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={860}
        empty={{
          icon: Package,
          title: noFilters ? "No packages yet" : "No packages match",
          description: noFilters
            ? "Create your first catering package so customers can start booking."
            : "Try a different search or status filter.",
          action: noFilters ? (
            <Button
              render={<Link href="/dashboard/manager/packages/new" />}
              nativeButton={false}
              variant="accent"
            >
              <Plus className="size-4" /> Create package
            </Button>
          ) : undefined,
        }}
        pagination={
          query.data
            ? { page: query.data.meta.page, totalPages: query.data.meta.totalPages, onChange: setPage }
            : undefined
        }
      />
    </div>
  );
}