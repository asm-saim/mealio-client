"use client";

import { authClient } from "@/lib/auth-client";

export function useCurrentUser() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user ?? null;
  const role = (user as { role?: string } | null)?.role ?? "customer";
  return { user, role, isPending };
}