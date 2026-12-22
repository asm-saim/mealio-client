"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/api";
import { adminApi } from "@/services/admin";
import type { LookupUser } from "@/types";
import { ActiveBadge, RoleBadge } from "./badges";

export function AuthorizeManagerButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="accent" onClick={() => setOpen(true)}>
        <UserPlus className="size-4" /> Add manager
      </Button>
      {open && <AuthorizeDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function AuthorizeDialog({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [found, setFound] = useState<LookupUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lookup = useMutation({
    mutationFn: () => adminApi.lookupUser(email.trim()),
    onMutate: () => {
      setError(null);
      setFound(null);
    },
    onSuccess: setFound,
    onError: (e) => setError(getErrorMessage(e)),
  });

  const authorize = useMutation({
    mutationFn: () => adminApi.setUserRole(found!.id, "manager", businessName.trim() || undefined),
    onSuccess: async () => {
      toast.success(`${found?.name} is now a catering manager`);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      onClose();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a catering manager</DialogTitle>
          <DialogDescription>
            The person must already have a Mealio account. Find them by email, then authorize them as a
            manager.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) lookup.mutate();
          }}
          className="space-y-2"
        >
          <Label htmlFor="authorize-email">Account email</Label>
          <div className="flex gap-2">
            <Input
              id="authorize-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="caterer@example.com"
              className="h-10"
            />
            <Button type="submit" variant="outline" disabled={lookup.isPending || !email.trim()}>
              {lookup.isPending && <Spinner />} Find
            </Button>
          </div>
        </form>

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}

        {found && (
          <div className="space-y-4">
            <div className="bg-muted/50 flex items-center gap-3 rounded-lg border p-3">
              <UserAvatar name={found.name} image={found.image} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{found.name}</p>
                <p className="text-muted-foreground truncate text-xs">{found.email}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <RoleBadge role={found.role} />
                <ActiveBadge active={found.isActive} />
              </div>
            </div>

            {found.role === "customer" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="authorize-business">
                    Business name <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="authorize-business"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Royal Feast Catering"
                    className="h-10"
                  />
                  <p className="text-muted-foreground text-xs">
                    They can complete the rest of their business profile after signing in.
                  </p>
                </div>
                <Button className="w-full" disabled={authorize.isPending} onClick={() => authorize.mutate()}>
                  {authorize.isPending && <Spinner />} Authorize as catering manager
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground text-sm">
                {found.role === "manager"
                  ? "This account is already a catering manager."
                  : "This is an admin account. Change its role from the Customers page if you really need to."}
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}