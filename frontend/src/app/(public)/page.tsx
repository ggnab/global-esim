import { Footer } from "@/components/layout/footer";
import { CatalogSection } from "@/components/features/catalog-section";
import { simPlansApi } from "@/apis/sim-plans.api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const plans = await simPlansApi.list().catch(() => []);

  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Header (onDark) render bên trong CatalogSection để đè lên hero tối, tránh 2 header */}
      <CatalogSection initialPlans={plans} />
      <Footer />
    </main>
  );
}
