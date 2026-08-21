import { api } from "./index";
import type { User } from "@/types/auth";

export const userApi = {
  me: () => api.get<User>("/api/v1/users/me"),
  updateMe: (body: Partial<Pick<User, "name" | "phone" | "avatar" | "locale" | "timezone">>) =>
    api.put<User>("/api/v1/users/me", body),
};
