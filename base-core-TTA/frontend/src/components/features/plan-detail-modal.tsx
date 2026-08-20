"use client";

import { Dialog, DialogContent } from "@/components/ui";
import { CountryPlanPicker } from "@/components/features/country-plan-picker";
import type { SimPlan, SimPlanCountryGroup } from "@/types/sim-plan";

/** Modal bảng chọn gói của một quốc gia — markup nằm ở `CountryPlanPicker`,
 *  dùng chung với trang sản phẩm đầy đủ `/products/[key]`. */
export function PlanDetailModal({
  group,
  onClose,
  onAdd,
  onBuyNow,
}: {
  group: SimPlanCountryGroup;
  onClose: () => void;
  onAdd: (plan: SimPlan, quantity: number) => void;
  onBuyNow: (plan: SimPlan, quantity: number) => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl p-0">
        <CountryPlanPicker group={group} onAdd={onAdd} onBuyNow={onBuyNow} />
      </DialogContent>
    </Dialog>
  );
}
