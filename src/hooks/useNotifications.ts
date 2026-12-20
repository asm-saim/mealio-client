"use client";

import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { notificationsApi } from "@/services/notifications";

// Use this hook in ONE place per page (the bell), because it also shows the toasts.
export function useNotifications() {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const userId = user?.id;
  const seen = useRef({ initialized: false, ids: new Set<string>() });

  // A different user means a fresh start (no toasts for their existing notifications)
  useEffect(() => {
    seen.current = { initialized: false, ids: new Set() };
  }, [userId]);

  const query = useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => notificationsApi.list(),
    enabled: Boolean(userId),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  // New unread notifications that appear after the first load pop up as toasts
  useEffect(() => {
    const items = query.data?.items;
    if (!items) return;
    if (seen.current.initialized) {
      items
        .filter((n) => !n.isRead && !seen.current.ids.has(n._id))
        .forEach((n) => toast(n.title, { description: n.message }));
    }
    items.forEach((n) => seen.current.ids.add(n._id));
    seen.current.initialized = true;
  }, [query.data]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const markRead = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: refresh,
  });
  const markAllRead = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: refresh,
  });

  return {
    items: query.data?.items ?? [],
    unreadCount: query.data?.unreadCount ?? 0,
    markRead: markRead.mutate,
    markAllRead: markAllRead.mutate,
  };
}