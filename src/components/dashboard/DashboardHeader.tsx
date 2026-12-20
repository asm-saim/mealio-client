"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ROLE_LABELS, type Role } from "@/constants/statuses";
import { type DashboardUser, SidebarContent } from "./DashboardSidebar";
import { getActiveNavItem } from "./nav";

export function DashboardHeader({ role, user }: { role: Role; user: DashboardUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = getActiveNavItem(role, pathname);

  return (
    <header className="bg-background/90 sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6 lg:px-8">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label="Open navigation menu"
          className="hover:bg-muted -ml-2 grid size-10 place-items-center rounded-md lg:hidden"
        >
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="bg-navy-dark w-72 gap-0 border-none p-0 text-white sm:max-w-72"
        >
          <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
          <SidebarContent role={role} user={user} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{ROLE_LABELS[role]}</p>
        <p className="truncate text-sm font-semibold">{active?.label ?? "Dashboard"}</p>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <Button
          render={<Link href="/" />}
          nativeButton={false}
          variant="ghost"
          size="sm"
          className="hidden sm:inline-flex"
        >
          Visit website
        </Button>
        <NotificationBell solid />
        <UserMenu solid />
      </div>
    </header>
  );
}