import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <span className="text-terracotta text-sm font-bold tracking-[0.2em] uppercase">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-3 text-3xl font-semibold sm:text-4xl lg:text-5xl">{title}</h2>
      {description && <p className="text-muted-foreground mt-4 text-lg">{description}</p>}
    </Reveal>
  );
}