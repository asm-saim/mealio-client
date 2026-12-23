"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clearAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function useLogout() {
  const queryClient = useQueryClient();

  return async () => {
    clearAuthToken(); // never reuse the previous user's JWT
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          queryClient.clear();
          toast.success("You have been logged out");
          window.location.assign(window.location.origin);
        },
        onError: () => {
          toast.error("Could not log out. Please try again.");
        },
      },
    });
  };
}