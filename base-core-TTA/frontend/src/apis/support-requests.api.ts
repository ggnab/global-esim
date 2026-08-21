import { api } from "./index";
import type { SupportRequest, SupportRequestStatus } from "@/types/support";
import type { PaginatedResponse } from "@/types/auth";

export const supportRequestsApi = {
  create: (body: { orderId: string; message: string }) => api.post<SupportRequest>("/api/v1/support-requests", body),
  mine: () => api.get<SupportRequest[]>("/api/v1/support-requests/mine"),
  getMine: (id: string) => api.get<SupportRequest>(`/api/v1/support-requests/mine/${id}`),
  addMyMessage: (id: string, message: string) =>
    api.post<SupportRequest>(`/api/v1/support-requests/mine/${id}/messages`, { message }),

  /** Khung chat nổi — hỏi đáp chung, không gắn đơn hàng. */
  getWidget: () => api.get<SupportRequest | null>("/api/v1/support-requests/widget"),
  sendWidgetMessage: (message: string) =>
    api.post<SupportRequest>("/api/v1/support-requests/widget/messages", { message }),

  adminList: (page = 1, limit = 20, status?: SupportRequestStatus, scope?: "order" | "general") => {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) query.set("status", status);
    if (scope) query.set("scope", scope);
    return api.get<PaginatedResponse<SupportRequest>>(`/api/v1/support-requests/admin?${query}`);
  },
  adminGet: (id: string) => api.get<SupportRequest>(`/api/v1/support-requests/admin/${id}`),
  adminAddMessage: (id: string, message: string) =>
    api.post<SupportRequest>(`/api/v1/support-requests/admin/${id}/messages`, { message }),
  adminSetStatus: (id: string, status: SupportRequestStatus) =>
    api.patch<SupportRequest>(`/api/v1/support-requests/admin/${id}/status`, { status }),
};
