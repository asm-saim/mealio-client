"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, LogOut } from "lucide-react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS, type Role } from "@/constants/statuses";
import { useLogout } from "@/hooks/useLogout";
import { cn } from "@/lib/utils";
import { DASHBOARD_NAV, isNavItemActive } from "./nav";

export interface DashboardUser {
  name: string;
  email: string;
  image: string | null;
}

export function SidebarContent({
  role,
  user,
  onNavigate,
}: {
  role: Role;
  user: DashboardUser;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const logout = useLogout();

  return (
    <div className="bg-navy-dark flex h-full flex-col text-white">
      <div className="flex h-20 shrink-0 items-center border-b border-white/10 px-6">
        <Logo tone="light" />
      </div>

      <nav aria-label="Dashboard" className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
        {DASHBOARD_NAV[role].map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-white/50 uppercase">
              {section.title}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active = isNavItemActive(item, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-coral text-foreground"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <item.icon className="size-[18px] shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
          <UserAvatar name={user.name} image={user.image} className="ring-coral size-10 ring-2" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-white/60">{ROLE_LABELS[role]}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            render={<Link href="/" />}
            nativeButton={false}
            variant="ghost-light"
            size="sm"
            className="flex-1 justify-start"
          >
            <Globe className="size-4" /> Website
          </Button>
          <Button
            variant="ghost-light"
            size="sm"
            className="flex-1 justify-start"
            onClick={async () => {
              onNavigate?.();
              await logout();
            }}
          >
            <LogOut className="size-4" /> Logout
          </Button>
        </div>
      </div>
    </div>
  );
}