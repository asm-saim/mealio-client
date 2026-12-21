import { api } from "@/lib/api";
import type { ApiList, ManagerPackageDoc, ManagerPackageRow } from "@/types";

export type PackageStatusFilter = "all" | "published" | "hidden";

export interface PackagePayload {
  name: string;
  categoryId: string;
  description: string;
  image: string;
  gallery: string[];
  pricePerPerson: number;
  minGuests: number;
  visibility: "published" | "hidden";
  additionalInfo: string;
  menuItems: {
    _id?: string;
    name: string;
    description: string;
    category: string;
    image?: string;
  }[];
}

export const managerPackagesApi = {
  list: async (params: { status: PackageStatusFilter; search?: string; page: number; limit?: number }) =>
    (await api.get<ApiList<ManagerPackageRow>>("/api/packages/mine", { params })).data,

  get: async (id: string) =>
    (await api.get<{ data: ManagerPackageDoc }>(`/api/packages/mine/${id}`)).data.data,

  create: async (payload: PackagePayload) =>
    (await api.post<{ data: { _id: string } }>("/api/packages", payload)).data.data,

  update: (id: string, payload: PackagePayload) => api.patch(`/api/packages/${id}`, payload),

  setVisibility: (id: string, visibility: "published" | "hidden") =>
    api.patch(`/api/packages/${id}`, { visibility }),

  remove: (id: string) => api.delete(`/api/packages/${id}`),
};