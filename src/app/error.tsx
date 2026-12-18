"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ErrorScreen } from "@/components/shared/ErrorScreen";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen
      code="500"
      title="Something went wrong"
      description="An unexpected error occurred. Please try again, or head back to the homepage."
    >
      <Button onClick={reset}>Try again</Button>
      <Button nativeButton={false} render={<Link href="/" />} variant="outline">
        Back to homepage
      </Button>
    </ErrorScreen>
  );
}