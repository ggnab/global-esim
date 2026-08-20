"use client";

import { useRouter } from "next/navigation";
import { PlanDetailModal } from "@/components/features/plan-detail-modal";
import { addManyToCart, useCart } from "@/contexts/cart-context";
import type { SimPlan, SimPlanCountryGroup } from "@/types/sim-plan";

/**
 * Modal chặn `/products/[key]` mở đè lên trang catalog — xem
 * `app/(public)/@modal/(.)products/[key]/page.tsx`.
 *
 * Đóng bằng router.back() thay vì đổi state: URL quay lại đúng trang trước
 * đó, đúng khuyến nghị của Next.js cho intercepting routes.
 */
export function ProductModal({ group }: { group: SimPlanCountryGroup }) {
  const router = useRouter();
  const cart = useCart();
  const close = () => router.back();

  return (
    <PlanDetailModal
      group={group}
      onClose={close}
      onAdd={(plan: SimPlan, quantity: number) => {
        addManyToCart(cart, plan, quantity, false);
        close();
      }}
      onBuyNow={(plan: SimPlan, quantity: number) => {
        addManyToCart(cart, plan, quantity, true);
        close();
      }}
    />
  );
}
