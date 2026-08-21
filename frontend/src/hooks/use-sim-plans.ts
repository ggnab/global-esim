"use client";

import { useCallback, useEffect, useState } from "react";
import { simPlansApi } from "@/apis/sim-plans.api";
import type { SimPlan, SimPlanDraft } from "@/types/sim-plan";

export function useSimPlans() {
  const [plans, setPlans] = useState<SimPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPlans(await simPlansApi.list());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể tải danh sách gói eSIM.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const createPlan = useCallback(
    async (draft: SimPlanDraft) => {
      await simPlansApi.create(draft);
      await load();
    },
    [load],
  );

  const deletePlan = useCallback(
    async (id: string) => {
      await simPlansApi.remove(id);
      await load();
    },
    [load],
  );

  // "Bán chạy" gắn theo cả quốc gia (xem sim-plan-picker/country-tile) nên bật
  // tắt phải áp cho toàn bộ gói của quốc gia đó cùng lúc, không còn theo từng
  // gói lẻ — gọi update() song song cho mọi id rồi tải lại một lần.
  const toggleCountryBestSeller = useCallback(
    async (planIds: string[], isBestSeller: boolean) => {
      await Promise.all(planIds.map((id) => simPlansApi.update(id, { isBestSeller })));
      await load();
    },
    [load],
  );

  return { plans, loading, error, reload: load, createPlan, deletePlan, toggleCountryBestSeller };
}
