import { api } from "./index";
import type { Settings } from "@/types/settings";

export const settingsApi = {
  getPublic: () => api.get<Settings>("/api/v1/settings/public"),
  update: (body: Partial<Settings>) => api.put<Settings>("/api/v1/settings/admin", body),
};
