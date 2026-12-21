import { api } from "@/lib/api";
import type { UserProfile } from "@/types";

export interface BusinessPayload {
  businessName: string;
  businessDescription: string;
  businessPhone: string;
  businessAddress: string;
  businessImage?: string;
}

export const profileApi = {
  get: async () => (await api.get<{ data: UserProfile }>("/api/me/profile")).data.data,
  updateBusiness: (payload: BusinessPayload) => api.patch("/api/me/business", payload),
};