"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clearAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function useLogout() {
  const router = useRouter();

  return async () => {
    clearAuthToken(); // never reuse the previous user's JWT
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("You have been logged out");
          router.push("/");
          router.refresh();
        },
        onError: () => {
          toast.error("Could not log out. Please try again.");
        },
      },
    });
  };
}