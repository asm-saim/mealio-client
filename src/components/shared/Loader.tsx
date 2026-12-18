import { ChefHat, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Small inline spinner for buttons and forms */
export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-4 animate-spin", className)} aria-hidden />;
}

/** Branded loader for page-level loading */
export function PageLoader({
  label = "Loading...",
  fullscreen = false,
}: {
  label?: string;
  fullscreen?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("grid place-items-center", fullscreen ? "min-h-svh" : "min-h-[60vh]")}
    >
      <div className="flex flex-col items-center gap-4">
        <span className="relative grid size-16 place-items-center">
          <span className="border-forest/15 border-t-saffron absolute inset-0 animate-spin rounded-full border-4" />
          <ChefHat className="text-forest size-6" />
        </span>
        <p className="text-muted-foreground text-sm">{label}</p>
      </div>
    </div>
  );
}