"use client";

import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { adminApi } from "@/services/admin";

export const selectClass =
  "border-input bg-background h-10 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SearchBox({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 pl-9"
      />
    </div>
  );
}

export function ManagerSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const query = useQuery({
    queryKey: ["admin", "manager-options"],
    queryFn: () => adminApi.managerOptions(),
    staleTime: 60_000,
  });

  return (
    <select
      aria-label="Filter by caterer"
      className={selectClass}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All caterers</option>
      {query.data?.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  );
}