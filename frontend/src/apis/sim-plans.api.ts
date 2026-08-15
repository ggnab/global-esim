import { api } from "./index";
import type { SimPlan, SimPlanDraft, SimPlanRegion } from "@/types/sim-plan";

export const simPlansApi = {
  list: (params?: { region?: SimPlanRegion; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.region) query.set("region", params.region);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return api.get<SimPlan[]>(`/api/v1/sim-plans${qs ? `?${qs}` : ""}`);
  },
  getById: (id: string) => api.get<SimPlan>(`/api/v1/sim-plans/${id}`),
  create: (body: SimPlanDraft) => api.post<SimPlan>("/api/v1/sim-plans", body),
  update: (id: string, body: Partial<SimPlanDraft>) => api.put<SimPlan>(`/api/v1/sim-plans/${id}`, body),
  remove: (id: string) => api.delete<void>(`/api/v1/sim-plans/${id}`),
};
