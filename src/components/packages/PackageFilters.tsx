"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export function PackageFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const urlSearch = params.get("search") ?? "";
  const urlCategory = params.get("category") ?? "";
  const urlMin = params.get("minPrice") ?? "";
  const urlMax = params.get("maxPrice") ?? "";
  const urlSort = params.get("sort") ?? "newest";
  const hasFilters = Boolean(
    urlSearch || urlCategory || urlMin || urlMax || urlSort !== "newest"
  );

  // Inputs are uncontrolled so typing never fights the URL; the effects below
  // only copy URL changes (back button, "Clear filters") into inputs that are not focused.
  const searchRef = useRef<HTMLInputElement>(null);
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);
  const sortRef = useRef<HTMLSelectElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    const el = searchRef.current;
    if (el && document.activeElement !== el) el.value = urlSearch;
  }, [urlSearch]);

  useEffect(() => {
    if (minRef.current && document.activeElement !== minRef.current) minRef.current.value = urlMin;
    if (maxRef.current && document.activeElement !== maxRef.current) maxRef.current.value = urlMax;
  }, [urlMin, urlMax]);

  useEffect(() => {
    if (sortRef.current) sortRef.current.value = urlSort;
  }, [urlSort]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Reads the live URL so a delayed (debounced) update never overwrites a newer change
  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page"); // any filter change goes back to page 1
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const onSearchChange = (value: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ search: value.trim() || undefined }), 400);
  };

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const min = minRef.current?.value.trim() ?? "";
    const max = maxRef.current?.value.trim() ?? "";
    const minN = min === "" ? null : Number(min);
    const maxN = max === "" ? null : Number(max);

    if ((minN !== null && !(minN >= 0)) || (maxN !== null && !(maxN >= 0))) {
      setPriceError("Enter valid prices of 0 or more");
      return;
    }
    if (minN !== null && maxN !== null && minN > maxN) {
      setPriceError("Min price can't be higher than max price");
      return;
    }
    setPriceError(null);
    update({ minPrice: min || undefined, maxPrice: max || undefined });
  };

  const clearAll = () => {
    clearTimeout(timer.current);
    setPriceError(null);
    router.replace(pathname, { scroll: false });
  };

  const chip = (label: string, value: string) => {
    const active = urlCategory === value;
    return (
      <button
        key={value || "all"}
        type="button"
        aria-pressed={active}
        onClick={() => update({ category: value || undefined })}
        className={cn(
          "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
          active
            ? "bg-navy border-navy text-white"
            : "bg-card hover:border-navy hover:text-navy"
        )}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="bg-card space-y-5 rounded-xl border p-5 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative flex-1">
          <label htmlFor="pkg-search" className="sr-only">
            Search packages by name
          </label>
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            id="pkg-search"
            ref={searchRef}
            type="search"
            defaultValue={urlSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search packages by name..."
            className="h-11 pl-9"
          />
        </form>

        <div className="flex items-center gap-2">
          <label htmlFor="pkg-sort" className="text-muted-foreground text-sm whitespace-nowrap">
            Sort by
          </label>
          <select
            id="pkg-sort"
            ref={sortRef}
            defaultValue={urlSort}
            onChange={(e) => update({ sort: e.target.value === "newest" ? undefined : e.target.value })}
            className="border-input bg-background h-11 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {chip("All", "")}
        {categories.map((c) => chip(c.name, c.slug))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <form onSubmit={applyPrice} noValidate className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <label htmlFor="min-price" className="text-muted-foreground text-xs">
              Min price (BDT)
            </label>
            <Input
              id="min-price"
              ref={minRef}
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={urlMin}
              placeholder="0"
              className="h-10 w-32"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="max-price" className="text-muted-foreground text-xs">
              Max price (BDT)
            </label>
            <Input
              id="max-price"
              ref={maxRef}
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={urlMax}
              placeholder="Any"
              className="h-10 w-32"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10">
            Apply
          </Button>
        </form>

        {hasFilters && (
          <Button type="button" variant="ghost" onClick={clearAll}>
            <X className="size-4" /> Clear filters
          </Button>
        )}
      </div>

      {priceError && (
        <p role="alert" className="text-destructive text-sm">
          {priceError}
        </p>
      )}
    </div>
  );
}