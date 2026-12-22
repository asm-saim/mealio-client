import type { BookingStatus, PaymentStatus, Role } from "@/constants/statuses";
import { api, publicApi } from "@/lib/api";
import type {
  AdminBookingRow,
  AdminPackageRow,
  AdminTransactionRow,
  AdminUserDetail,
  AdminUserRow,
  ApiList,
  Category,
  LookupUser,
  ManagerOption,
  TransactionsSummary,
} from "@/types";

type Page = { page: number; limit?: number };

export const adminApi = {
  users: async (params: Page & { role: "all" | Role; status: "all" | "active" | "inactive"; search?: string }) =>
    (await api.get<ApiList<AdminUserRow>>("/api/admin/users", { params })).data,

  lookupUser: async (email: string) =>
    (await api.get<{ data: LookupUser }>("/api/admin/users/lookup", { params: { email } })).data.data,

  userDetail: async (id: string) =>
    (await api.get<{ data: AdminUserDetail }>(`/api/admin/users/${id}`)).data.data,

  setUserRole: (id: string, role: Role, businessName?: string) =>
    api.patch(`/api/admin/users/${id}/role`, { role, businessName }),

  setUserStatus: (id: string, isActive: boolean) => api.patch(`/api/admin/users/${id}/status`, { isActive }),

  managerOptions: async () =>
    (await api.get<{ data: ManagerOption[] }>("/api/admin/managers/options")).data.data,

  packages: async (
    params: Page & { search?: string; category?: string; manager?: string; visibility: "all" | "published" | "hidden" }
  ) => (await api.get<ApiList<AdminPackageRow>>("/api/admin/packages", { params })).data,

  moderatePackage: (id: string, body: { visibility?: "published" | "hidden"; isFeatured?: boolean }) =>
    api.patch(`/api/admin/packages/${id}`, body),

  bookings: async (
    params: Page & {
      search?: string;
      manager?: string;
      status: "all" | BookingStatus;
      payment: "all" | "awaiting" | PaymentStatus;
      eventFrom?: string;
      eventTo?: string;
      flagged?: "yes";
    }
  ) => (await api.get<ApiList<AdminBookingRow>>("/api/admin/bookings", { params })).data,

  flagBooking: (id: string, flagged: boolean, note?: string) =>
    api.patch(`/api/admin/bookings/${id}/flag`, { flagged, note }),

  cancelBooking: (id: string, reason: string) => api.patch(`/api/admin/bookings/${id}/cancel`, { reason }),

  transactions: async (
    params: Page & {
      status: "all" | "paid" | "pending" | "failed" | "refunded";
      search?: string;
      manager?: string;
    }
  ) => (await api.get<ApiList<AdminTransactionRow>>("/api/admin/transactions", { params })).data,

  transactionsSummary: async () =>
    (await api.get<{ data: TransactionsSummary }>("/api/admin/transactions/summary")).data.data,
};

export interface CategoryPayload {
  name: string;
  description: string;
  image: string;
}

// Reads are public; writes need an admin token
export const categoriesApi = {
  list: async () => (await publicApi.get<{ data: Category[] }>("/api/categories")).data.data,
  create: (payload: CategoryPayload) => api.post("/api/categories", payload),
  update: (id: string, payload: Partial<CategoryPayload>) => api.patch(`/api/categories/${id}`, payload),
  remove: (id: string) => api.delete(`/api/categories/${id}`),
};