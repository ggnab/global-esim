import { notFound } from "next/navigation";
import { simPlansApi } from "@/apis/sim-plans.api";
import { buildFullCountryCatalog } from "@/services/sim-plan.service";
import { ProductModal } from "@/components/features/product-modal";

/** Chặn `/products/[key]` khi điều hướng từ trong nhóm (public) — hiện modal
 *  chồng lên trang catalog thay vì rời khỏi nó. Vào thẳng URL/F5 bỏ qua file
 *  này, render `../../products/[key]/page.tsx` (trang đầy đủ). */
export default async function InterceptedProductPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const plans = await simPlansApi.list().catch(() => []);
  const group = buildFullCountryCatalog(plans).find((g) => g.key === key);
  if (!group) notFound();

  return <ProductModal group={group} />;
}
