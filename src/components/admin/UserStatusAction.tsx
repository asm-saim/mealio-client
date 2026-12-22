"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getErrorMessage } from "@/lib/api";
import type { AdminUserRow } from "@/types";
import { adminApi } from "@/services/admin";

export function UserStatusAction({ user }: { user: Pick<AdminUserRow, "_id" | "name" | "role" | "isActive"> }) {
  const { user: me } = useCurrentUser();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const isManager = user.role === "manager";

  const mutation = useMutation({
    mutationFn: () => adminApi.setUserStatus(user._id, !user.isActive),
    onSuccess: async () => {
      toast.success(user.isActive ? `${user.name} was deactivated` : `${user.name} was reactivated`);
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setOpen(false);
    },
  });

  if (me?.id === user._id) return <span className="text-muted-foreground text-xs">This is you</span>;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={user.isActive ? "text-destructive hover:text-destructive" : undefined}
        onClick={() => setOpen(true)}
      >
        {user.isActive ? "Deactivate" : "Activate"}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={user.isActive ? `Deactivate ${user.name}?` : `Reactivate ${user.name}?`}
        description={
          user.isActive
            ? isManager
              ? `${user.name} won't be able to sign in, and their packages are hidden from customers until the account is reactivated. Existing bookings are NOT cancelled, so check them first.`
              : `${user.name} won't be able to sign in or use Mealio until the account is reactivated.`
            : `${user.name} will be able to sign in again${isManager ? ", and their published packages become visible again" : ""}.`
        }
        confirmLabel={user.isActive ? "Deactivate" : "Reactivate"}
        destructive={user.isActive}
        loading={mutation.isPending}
        onConfirm={() => mutation.mutate()}
      />
    </>
  );
}