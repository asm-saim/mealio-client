"use client";

import Link from "next/link";
import { LayoutDashboard, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_LABELS } from "@/constants/statuses";
import { getDashboardPath } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useLogout } from "@/hooks/useLogout";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./UserAvatar";

export function UserMenu({ solid }: { solid: boolean }) {
  const { user, role, isPending } = useCurrentUser();
  const logout = useLogout();

  if (isPending) {
    return <Skeleton className={cn("size-10 rounded-full", !solid && "bg-white/20")} />;
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button
          render={<Link href="/login" />}
          nativeButton={false}
          variant={solid ? "ghost" : "ghost-light"}
        >
          Login
        </Button>
        <Button render={<Link href="/register" />} nativeButton={false} variant="accent">
          Register
        </Button>
      </div>
    );
  }

  const dashboard = getDashboardPath(role);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open user menu"
        className="ring-coral focus-visible:ring-offset-background rounded-full ring-2 outline-none focus-visible:ring-offset-2"
      >
        <UserAvatar name={user.name} image={user.image} />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-muted-foreground truncate text-xs">{user.email}</p>
            <span className="bg-accent text-accent-foreground mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium">
              {ROLE_LABELS[role] ?? "Customer"}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href={dashboard} />}>
          <LayoutDashboard className="size-4" /> Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={`${dashboard}/profile`} />}>
          <UserIcon className="size-4" /> My profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => logout()}
          className="text-destructive focus:text-destructive cursor-pointer"
        >
          <LogOut className="size-4" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}