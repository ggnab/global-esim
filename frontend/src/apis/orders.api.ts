import { api } from "./index";
import type { Order, OrderStatus, PaymentMethod } from "@/types/order";
import type { PaginatedResponse } from "@/types/auth";

export const ordersApi = {
  create: (body: { items: { simPlanId: string; quantity: number }[]; paymentMethod: PaymentMethod }) =>
    api.post<Order>("/api/v1/orders", body),
  mine: () => api.get<Order[]>("/api/v1/orders/mine"),

  adminList: (page = 1, limit = 20, status?: OrderStatus) => {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) query.set("status", status);
    return api.get<PaginatedResponse<Order>>(`/api/v1/orders/admin?${query}`);
  },
  adminSummary: () => api.get<Record<OrderStatus, number>>("/api/v1/orders/admin/summary"),
  adminConfirmPayment: (orderId: string) => api.patch<Order>(`/api/v1/orders/admin/${orderId}/confirm-payment`),
  adminCancel: (orderId: string) => api.patch<Order>(`/api/v1/orders/admin/${orderId}/cancel`),
};
