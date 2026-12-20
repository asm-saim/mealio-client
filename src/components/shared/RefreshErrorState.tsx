"use client";

import { useRouter } from "next/navigation";
import { ErrorState } from "./ErrorState";

export function RefreshErrorState({ message }: { message?: string }) {
  const router = useRouter();
  return <ErrorState message={message} onRetry={() => router.refresh()} />;
}