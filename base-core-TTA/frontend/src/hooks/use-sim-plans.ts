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

  const toggleBestSeller = useCallback(
    async (id: string, isBestSeller: boolean) => {
      await simPlansApi.update(id, { isBestSeller });
      await load();
    },
    [load],
  );

  return { plans, loading, error, reload: load, createPlan, deletePlan, toggleBestSeller };
}
