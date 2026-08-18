import { api } from "./index";
import type { PaymentMethod, User } from "@/types/auth";

export const userApi = {
  me: () => api.get<User>("/api/v1/users/me"),
  updateMe: (body: Partial<Pick<User, "name" | "phone" | "avatar" | "locale" | "timezone">>) =>
    api.put<User>("/api/v1/users/me", body),

  addFavorite: (productId: string) => api.post<User>("/api/v1/users/me/favorites", { productId }),
  deleteFavorite: (productId: string) =>
    api.delete<User>(`/api/v1/users/me/favorites/${encodeURIComponent(productId)}`),

  addPaymentMethod: (body: Omit<PaymentMethod, "_id">) => api.post<User>("/api/v1/users/me/payment-methods", body),
  deletePaymentMethod: (paymentMethodId: string) =>
    api.delete<User>(`/api/v1/users/me/payment-methods/${paymentMethodId}`),
};
