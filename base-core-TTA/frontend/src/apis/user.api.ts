import { api } from "./index";
import type { Address, PaymentMethod, User } from "@/types/auth";

export const userApi = {
  me: () => api.get<User>("/api/v1/users/me"),
  updateMe: (body: Partial<Pick<User, "name" | "phone" | "avatar" | "locale" | "timezone">>) =>
    api.put<User>("/api/v1/users/me", body),

  addAddress: (body: Omit<Address, "_id">) => api.post<User>("/api/v1/users/me/addresses", body),
  updateAddress: (addressId: string, body: Partial<Omit<Address, "_id">>) =>
    api.put<User>(`/api/v1/users/me/addresses/${addressId}`, body),
  deleteAddress: (addressId: string) => api.delete<User>(`/api/v1/users/me/addresses/${addressId}`),

  addFavorite: (productId: string) => api.post<User>("/api/v1/users/me/favorites", { productId }),
  deleteFavorite: (productId: string) =>
    api.delete<User>(`/api/v1/users/me/favorites/${encodeURIComponent(productId)}`),

  addPaymentMethod: (body: Omit<PaymentMethod, "_id">) => api.post<User>("/api/v1/users/me/payment-methods", body),
  deletePaymentMethod: (paymentMethodId: string) =>
    api.delete<User>(`/api/v1/users/me/payment-methods/${paymentMethodId}`),
};
