"use client";

import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  message = "We couldn't load this right now.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="bg-card flex flex-col items-center rounded-xl border px-6 py-14 text-center">
      <span className="bg-destructive/10 text-destructive mb-4 grid size-14 place-items-center rounded-full">
        <TriangleAlert className="size-6" />
      </span>
      <h3 className="text-xl font-semibold">Something went wrong</h3>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm">{message}</p>
      {onRetry && (
        <Button className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}