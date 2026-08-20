import { notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { simPlansApi } from "@/apis/sim-plans.api";
import { buildFullCountryCatalog } from "@/services/sim-plan.service";
import { ProductPageView } from "@/components/features/product-page-view";

export const dynamic = "force-dynamic";

/** Trang đầy đủ cho các gói của một quốc gia — render khi vào thẳng URL, chia
 *  sẻ link, hoặc F5. Bấm từ danh mục thì bị chặn thành modal, xem
 *  `../@modal/(.)products/[key]/page.tsx`.
 *
 * `key` khớp một mã trong `WORLD_COUNTRIES` là luôn tìm ra group (có thể rỗng
 * — quốc gia chưa có gói), chỉ 404 khi mã hoàn toàn không tồn tại. */
export default async function ProductPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const plans = await simPlansApi.list().catch(() => []);
  const group = buildFullCountryCatalog(plans).find((g) => g.key === key);
  if (!group) notFound();

  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />
      <ProductPageView group={group} />
      <Footer />
    </main>
  );
}
