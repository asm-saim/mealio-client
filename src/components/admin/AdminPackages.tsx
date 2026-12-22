"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, FileText, MoreHorizontal, Package, Pencil, Star, StarOff, Trash2, X } from "lucide-react";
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
import { useDebounce } from "@/hooks/useDebounce";
import { getErrorMessage } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { adminApi, categoriesApi } from "@/services/admin";
import { managerPackagesApi } from "@/services/managerPackages";
import type { AdminPackageRow } from "@/types";
import { AdminPackageDialog } from "./AdminPackageDialog";
import { ManagerSelect, SearchBox, selectClass } from "./filters";

type Visibility = "all" | "published" | "hidden";
const TABS: { value: Visibility; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "hidden", label: "Hidden" },
];

const pill = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

function PackageActions({ pkg }: { pkg: AdminPackageRow }) {
  const queryClient = useQueryClient();
  const [viewing, setViewing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const published = pkg.visibility === "published";
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin"] });

  const moderate = useMutation({
    mutationFn: (body: { visibility?: "published" | "hidden"; isFeatured?: boolean }) =>
      adminApi.moderatePackage(pkg._id, body),
    onSuccess: async () => {
      toast.success("Package updated");
      await refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: () => managerPackagesApi.remove(pkg._id),
    onSuccess: async () => {
      toast.success("Package removed");
      setDeleting(false);
      await refresh();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setDeleting(false);
    },
  });

  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => setViewing(true)}>
        View
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`More actions for ${pkg.name}`}
          className="hover:bg-muted grid size-8 place-items-center rounded-md border outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem render={<Link href={`/dashboard/admin/packages/${pkg._id}/edit`} />}>
            <Pencil className="size-4" /> Edit details
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={moderate.isPending}
            onClick={() => moderate.mutate({ visibility: published ? "hidden" : "published" })}
          >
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
          <DropdownMenuItem
            disabled={moderate.isPending || !published || pkg.ownerSuspended}
            onClick={() => moderate.mutate({ isFeatured: !pkg.isFeatured })}
          >
            {pkg.isFeatured ? (
              <>
                <StarOff className="size-4" /> Remove from featured
              </>
            ) : (
              <>
                <Star className="size-4" /> Feature on home page
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDeleting(true)} className="text-destructive focus:text-destructive">
            <Trash2 className="size-4" /> Remove package
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AdminPackageDialog pkg={pkg} open={viewing} onOpenChange={setViewing} />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Remove "${pkg.name}"?`}
        description="It will be removed from the website and the caterer will be notified. Existing bookings keep their own copy of the package details. Packages with active bookings can't be removed: hide them instead."
        confirmLabel="Remove package"
        destructive
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}

const columns: Column<AdminPackageRow>[] = [
  {
    key: "package",
    header: "Package",
    cell: (p) => (
      <div className="flex items-center gap-3">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
          <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="line-clamp-1 font-medium">{p.name}</p>
          <p className="text-muted-foreground text-xs">{p.category?.name ?? "No category"}</p>
        </div>
      </div>
    ),
  },
  { key: "caterer", header: "Caterer", className: "max-w-44", cell: (p) => p.managerName ?? "–" },
  {
    key: "price",
    header: "Price / person",
    align: "right",
    className: "font-medium whitespace-nowrap",
    cell: (p) => formatPrice(p.pricePerPerson),
  },
  { key: "guests", header: "Min guests", align: "right", cell: (p) => p.minGuests },
  { key: "items", header: "Menu items", align: "right", cell: (p) => p.menuItemCount },
  {
    key: "status",
    header: "Status",
    cell: (p) => (
      <div className="flex flex-wrap gap-1.5">
        <span
          className={cn(
            pill,
            p.visibility === "published"
              ? "border-emerald-200 bg-emerald-100 text-emerald-900"
              : "border-slate-200 bg-slate-100 text-slate-700"
          )}
        >
          {p.visibility === "published" ? "Published" : "Hidden"}
        </span>
        {p.isFeatured && <span className={cn(pill, "border-amber-200 bg-amber-100 text-amber-900")}>Featured</span>}
        {p.ownerSuspended && (
          <span className={cn(pill, "border-red-200 bg-red-100 text-red-900")}>Caterer deactivated</span>
        )}
      </div>
    ),
  },
  { key: "actions", header: "Actions", align: "right", cell: (p) => <PackageActions pkg={p} /> },
];

export function AdminPackages({ fixedManagerId }: { fixedManagerId?: string }) {
  const [visibility, setVisibility] = useState<Visibility>("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [manager, setManager] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search.trim(), 400);

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.list(),
    staleTime: 5 * 60_000,
  });

  const managerFilter = fixedManagerId ?? (manager || undefined);
  const query = useQuery({
    queryKey: ["admin", "packages", visibility, debounced, category, managerFilter, page],
    queryFn: () =>
      adminApi.packages({
        visibility,
        search: debounced || undefined,
        category: category || undefined,
        manager: managerFilter,
        page,
        limit: 10,
      }),
    placeholderData: keepPreviousData,
  });

  const hasFilters = Boolean(search || category || manager || visibility !== "all");
  const reset = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <FilterTabs value={visibility} options={TABS} onChange={reset(setVisibility)} />
        <SearchBox value={search} onChange={reset(setSearch)} placeholder="Search by package name..." label="Search packages" />
        <select
          aria-label="Filter by category"
          className={selectClass}
          value={category}
          onChange={(e) => reset(setCategory)(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.data?.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        {!fixedManagerId && <ManagerSelect value={manager} onChange={reset(setManager)} />}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setVisibility("all");
              setSearch("");
              setCategory("");
              setManager("");
              setPage(1);
            }}
          >
            <X className="size-4" /> Clear filters
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        rows={query.data?.data}
        getRowKey={(p) => p._id}
        isLoading={query.isPending}
        isFetching={query.isPlaceholderData}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={1000}
        empty={{
          icon: hasFilters ? FileText : Package,
          title: hasFilters ? "No packages match" : "No packages yet",
          description: hasFilters ? "Try different filters." : "Packages created by caterers appear here.",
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
