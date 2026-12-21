import { api } from "@/lib/api";
import type {
  ApiList,
  BookingListItem,
  PaymentSummary,
  TransactionDetail,
  TransactionRow,
  VerifyResult,
} from "@/types";

export type TransactionFilter = "all" | "paid" | "pending" | "failed" | "refunded";
type ListParams = { status: TransactionFilter; page: number; limit?: number };

export const paymentsApi = {
  checkout: async (bookingId: string) =>
    (
      await api.post<{ data: { url: string; transactionId: string } }>(
        `/api/payments/checkout/${bookingId}`
      )
    ).data.data,

  verify: async (sessionId: string) =>
    (await api.post<{ data: VerifyResult }>("/api/payments/verify", { sessionId })).data.data,

  mine: async (params: ListParams) =>
    (await api.get<ApiList<TransactionRow>>("/api/payments/mine", { params })).data,

  manager: async (params: ListParams) =>
    (await api.get<ApiList<TransactionRow>>("/api/payments/manager", { params })).data,

  summary: async () =>
    (await api.get<{ data: PaymentSummary }>("/api/payments/manager/summary")).data.data,

  awaiting: async (params: { page: number; limit?: number }) =>
    (await api.get<ApiList<BookingListItem>>("/api/payments/manager/awaiting", { params })).data,

  detail: async (id: string) =>
    (await api.get<{ data: TransactionDetail }>(`/api/payments/${id}`)).data.data,
};