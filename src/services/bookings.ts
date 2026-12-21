import type { BookingStatus } from "@/constants/statuses";
import { api } from "@/lib/api";
import type { ApiList, BookingDetail, BookingListItem } from "@/types";

export type BookingFilter = "all" | BookingStatus;

export type EventView = "upcoming" | "ongoing" | "completed" | "all";

export interface CreateBookingPayload {
  packageId: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  contactPhone: string;
  specialRequirements?: string;
}

type ListParams = { status: BookingFilter; page: number; limit?: number };

export const bookingsApi = {
  create: async (payload: CreateBookingPayload) =>
    (
      await api.post<{
        data: { _id: string; totalAmount: number; status: BookingStatus };
      }>("/api/bookings", payload)
    ).data.data,

  mine: async (params: ListParams) =>
    (await api.get<ApiList<BookingListItem>>("/api/bookings/mine", { params })).data,

  incoming: async (params: ListParams) =>
    (await api.get<ApiList<BookingListItem>>("/api/bookings/incoming", { params })).data,

  events: async (params: { view: EventView; page: number; limit?: number }) =>
    (await api.get<ApiList<BookingListItem>>("/api/bookings/events", { params })).data,

  get: async (id: string) =>
    (await api.get<{ data: BookingDetail }>(`/api/bookings/${id}`)).data.data,

  cancel: (id: string) => api.patch(`/api/bookings/${id}/cancel`),

  accept: (id: string) => api.patch(`/api/bookings/${id}/accept`),

  reject: (id: string, reason?: string) =>
    api.patch(`/api/bookings/${id}/reject`, { reason: reason || undefined }),

  setStatus: (id: string, status: "preparation" | "in_progress" | "completed") =>
    api.patch(`/api/bookings/${id}/status`, { status }),
};
