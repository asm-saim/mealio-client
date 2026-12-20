"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNotifications } from "@/hooks/useNotifications";
import { timeAgo } from "@/lib/date";
import { cn } from "@/lib/utils";

export function NotificationBell({ solid }: { solid: boolean }) {
  const { items, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className={cn(
          "relative grid size-10 place-items-center rounded-full outline-none transition-colors",
          solid ? "text-foreground hover:bg-muted" : "text-white hover:bg-white/10"
        )}
      >
        <Bell className="size-5" />
        {unreadCount > 0 && (
          <span className="bg-coral text-foreground absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="max-h-[28rem] w-80 overflow-y-auto">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between">
            <span className="text-sm font-semibold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead()}
                className="text-navy text-xs font-medium hover:underline"
              >
                Mark all read
              </button>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />

        {items.length === 0 ? (
          <p className="text-muted-foreground px-3 py-8 text-center text-sm">You&rsquo;re all caught up.</p>
        ) : (
          items.map((n) => (
            <DropdownMenuItem
              key={n._id}
              render={<Link href={n.link ?? "/dashboard"} />}
              onClick={() => !n.isRead && markRead(n._id)}
              className="flex-col items-start gap-0.5 py-2.5"
            >
              <span className="flex w-full items-center gap-2">
                {!n.isRead && <span className="bg-coral size-2 shrink-0 rounded-full" aria-label="Unread" />}
                <span className="text-sm font-semibold">{n.title}</span>
              </span>
              <span className="text-muted-foreground line-clamp-2 text-xs">{n.message}</span>
              <span className="text-muted-foreground/80 text-[11px]">{timeAgo(n.createdAt)}</span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}