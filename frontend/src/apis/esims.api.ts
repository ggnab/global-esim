import { api } from "./index";
import type { PurchasedEsim } from "@/types/order";

export const esimsApi = {
  mine: () => api.get<PurchasedEsim[]>("/api/v1/esims/mine"),
  activate: (esimId: string) => api.post<PurchasedEsim>(`/api/v1/esims/${esimId}/activate`),
};
