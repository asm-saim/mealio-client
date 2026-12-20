"use client";

import { ErrorScreen } from "@/components/shared/ErrorScreen";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/useLogout";

export function DeactivatedNotice() {
  const logout = useLogout();

  return (
    <ErrorScreen
      code="403"
      title="Account deactivated"
      description="Your account has been deactivated. Please contact support if you think this is a mistake."
    >
      <Button onClick={() => logout()}>Log out</Button>
    </ErrorScreen>
  );
}