"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_LABELS, ROLES, type Role } from "@/constants/statuses";
import { getErrorMessage } from "@/lib/api";
import { adminApi } from "@/services/admin";
import type { AdminUserRow } from "@/types";
import { selectClass } from "./filters";

const NOTES: Record<Role, string> = {
  customer: "They will lose access to the admin or caterer tools and keep customer access only.",
  manager:
    "They will be able to create packages and handle booking requests. Their account must be approved by you, which this action does.",
  admin: "Admins have full control over the platform: users, packages, bookings and payments. Be careful.",
};

export function ChangeRoleDialog({ user, onClose }: { user: AdminUserRow; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<Role>(user.role === "customer" ? "manager" : "customer");
  const [businessName, setBusinessName] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      adminApi.setUserRole(user._id, role, role === "manager" ? businessName.trim() || undefined : undefined),
    onSuccess: async () => {
      toast.success(`${user.name} is now ${ROLE_LABELS[role].toLowerCase()}`);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      onClose();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Change role for ${user.name}`}
      description={`Current role: ${ROLE_LABELS[user.role]}. The change applies immediately.`}
      confirmLabel="Change role"
      destructive={role === "customer" && user.role !== "customer"}
      loading={mutation.isPending}
      onConfirm={() => mutation.mutate()}
    >
      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="new-role">New role</Label>
          <select
            id="new-role"
            className={`${selectClass} w-full`}
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {ROLES.filter((r) => r !== user.role).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <p className="text-muted-foreground text-xs">{NOTES[role]}</p>
        </div>

        {role === "manager" && (
          <div className="space-y-2">
            <Label htmlFor="role-business">
              Business name <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              id="role-business"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="h-10"
            />
          </div>
        )}
        {user.role === "manager" && (
          <p className="text-xs text-amber-800">
            Their packages will be hidden from customers. This is blocked while they have active events.
          </p>
        )}
      </div>
    </ConfirmDialog>
  );
}