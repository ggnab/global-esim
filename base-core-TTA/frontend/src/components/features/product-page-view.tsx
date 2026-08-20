"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CountryPlanPicker } from "@/components/features/country-plan-picker";
import { addManyToCart, useCart } from "@/contexts/cart-context";
import type { SimPlan, SimPlanCountryGroup } from "@/types/sim-plan";

/**
 * Bản trang đầy đủ của `PlanDetailModal` — dùng khi vào thẳng
 * `/products/[key]` (link chia sẻ, tab mới, F5) thay vì bấm từ danh mục, nơi
 * route bị chặn thành modal (xem `@modal/(.)products/[key]`).
 */
export function ProductPageView({ group }: { group: SimPlanCountryGroup }) {
  const router = useRouter();
  const cart = useCart();
  const goToCatalog = () => router.push("/");

  return (
    <section className="mx-auto w-full max-w-4xl flex-1 px-6 py-10 sm:px-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-ink hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Về danh mục
      </Link>
      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-e1">
        <CountryPlanPicker
          group={group}
          onAdd={(plan: SimPlan, quantity: number) => {
            addManyToCart(cart, plan, quantity, false);
            goToCatalog();
          }}
          onBuyNow={(plan: SimPlan, quantity: number) => {
            addManyToCart(cart, plan, quantity, true);
            goToCatalog();
          }}
        />
      </div>
    </section>
  );
}
