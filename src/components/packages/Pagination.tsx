import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function pageList(page: number, total: number): (number | "gap")[] {
  const pages = [...new Set([1, total, page - 1, page, page + 1])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const out: (number | "gap")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  query,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) if (value && key !== "page") qs.set(key, value);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const box =
    "grid size-10 place-items-center rounded-md border text-sm font-medium transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} aria-label="Previous page" className={cn(box, "hover:border-navy")}>
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span aria-disabled className={cn(box, "text-muted-foreground opacity-50")}>
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pageList(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="text-muted-foreground px-1">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              box,
              p === page ? "bg-navy border-navy text-white" : "bg-card hover:border-navy"
            )}
          >
            {p}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={href(page + 1)} aria-label="Next page" className={cn(box, "hover:border-navy")}>
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span aria-disabled className={cn(box, "text-muted-foreground opacity-50")}>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}