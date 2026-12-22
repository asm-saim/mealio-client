import { api } from "@/lib/api";
import type {
  AdminAnalytics,
  CustomerAnalytics,
  ManagerAnalytics,
} from "@/types";

export const analyticsApi = {
  customer: async (months: number) =>
    (await api.get<{ data: CustomerAnalytics }>("/api/analytics/customer", { params: { months } })).data.data,
  manager: async (months: number) =>
    (await api.get<{ data: ManagerAnalytics }>("/api/analytics/manager", { params: { months } })).data.data,
  admin: async (months: number) =>
    (await api.get<{ data: AdminAnalytics }>("/api/analytics/admin", { params: { months } })).data.data,
};
