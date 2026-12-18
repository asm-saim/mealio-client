import Link from "next/link";
import { ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link href="/" aria-label="Mealio home" className={cn("flex items-center gap-2", className)}>
      <span className="bg-saffron text-foreground grid size-10 place-items-center rounded-full">
        <ChefHat className="size-5" />
      </span>
      <span
        className={cn(
          "font-heading text-2xl font-semibold transition-colors",
          tone === "light" ? "text-white" : "text-forest"
        )}
      >
        Mealio
      </span>
    </Link>
  );
}