import { api } from "@/lib/api";
import type { AppNotification } from "@/types";

export const notificationsApi = {
  list: async () =>
    (
      await api.get<{ data: { items: AppNotification[]; unreadCount: number } }>(
        "/api/notifications"
      )
    ).data.data,
  markRead: (id: string) => api.patch(`/api/notifications/${id}/read`),
  markAllRead: () => api.patch("/api/notifications/read-all"),
};