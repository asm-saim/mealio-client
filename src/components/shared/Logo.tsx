import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link href="/" aria-label="Mealio home" className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/logo.png"
        alt=""
        width={56}
        height={56}
        priority
        className="size-14 shrink-0 object-contain"
      />
      <span
        className={cn(
          "font-heading text-2xl font-semibold transition-colors",
          tone === "light" ? "text-white" : "text-navy"
        )}
      >
        Mealio
      </span>
    </Link>
  );
}