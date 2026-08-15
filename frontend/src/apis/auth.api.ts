import { api, accountCreationApi, tokenStore } from "./index";
import type { AuthSession, PaginatedResponse, User, UserRole, UserStatus } from "@/types/auth";

const saveSession = (session: AuthSession) => {
  tokenStore.setAccessToken(session.accessToken);
  tokenStore.setRefreshToken(session.refreshToken);
  return session;
};

export const authApi = {
  register: (body: { name: string; email: string; phone?: string; password: string }) =>
    api.post<AuthSession>("/api/v1/auth/register", body).then(saveSession),
  login: (body: { email: string; password: string }) =>
    api.post<AuthSession>("/api/v1/auth/login", body).then(saveSession),
  adminLogin: (body: { email: string; password: string }) =>
    api.post<AuthSession>("/api/v1/auth/admin/login", body).then(saveSession),
  logout: async () => {
    try {
      await api.post("/api/v1/auth/logout");
    } finally {
      tokenStore.clear();
    }
  },
  me: () => api.get<User>("/api/v1/auth/me"),
  forgotPassword: (email: string) => api.post<{ message: string }>("/api/v1/auth/forgot-password", { email }),
  resetPassword: (body: { email: string; otp: string; password: string }) =>
    api.post<{ message: string }>("/api/v1/auth/reset-password", body),

  adminListUsers: (page = 1, limit = 20, search = "", status?: UserStatus) => {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) query.set("search", search);
    if (status) query.set("status", status);
    return api.get<PaginatedResponse<User>>(`/api/v1/auth/admin/users?${query}`);
  },
  adminUpdateStatus: (userId: string, status: UserStatus) =>
    api.patch<User>(`/api/v1/auth/admin/users/${userId}/status`, { status }),
  adminUpdateAccess: (userId: string, role: UserRole) =>
    api.patch<User>(`/api/v1/auth/admin/users/${userId}/access`, { role }),
};

// Registering a brand-new admin must not touch the current admin's own
// session — uses the token-store-free client, see apis/index.ts.
export const createAdminAccount = async (body: { name: string; email: string; phone?: string; password: string }) => {
  const session = await accountCreationApi.post<AuthSession>("/api/v1/auth/register", body);
  await authApi.adminUpdateAccess(session.user.id, "admin");
  return session.user;
};
