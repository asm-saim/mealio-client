"use client";

import { useEffect } from "react";
import { setSessionKnownInactive } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function useCurrentUser() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user ?? null;
  const role = (user as { role?: string } | null)?.role ?? "customer";

  useEffect(() => {
    if (!isPending) setSessionKnownInactive(!data?.user);
  }, [data?.user, isPending]);

  return { user, role, isPending };
}
