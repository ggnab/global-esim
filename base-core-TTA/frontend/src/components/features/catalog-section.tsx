"use client";

import { Globe } from "lucide-react";
import { HeroSection } from "@/components/features/hero-section";
import { HowItWorksSection } from "@/components/features/how-it-works-section";
import { FaqSection } from "@/components/features/faq-section";
import { ContactFab } from "@/components/features/contact-fab";
import { CountryTile } from "@/components/features/country-tile";
import { useCatalogPlans } from "@/hooks/use-catalog-plans";
import { Button, Card, Eyebrow, SearchInput } from "@/components/ui";
import type { SimPlan } from "@/types/sim-plan";

/**
 * Trang chủ công khai: hero, lưới gói cước kèm bộ lọc, khối "3 bước" và chi
 * tiết gói.
 *
 * Component này chỉ điều phối. State catalog nằm ở useCatalogPlans, các khối
 * hiển thị nằm ở file riêng — trước đây tất cả dồn vào một file 600 dòng.
 * Chi tiết một gói nằm ở route `/products/[id]` (modal chặn khi bấm từ đây,
 * trang đầy đủ khi vào thẳng URL) — xem `app/(public)/@modal`.
 */
export function CatalogSection({ initialPlans }: { initialPlans: SimPlan[] }) {
  const catalog = useCatalogPlans(initialPlans);

  return (
    <>
      {/* A. Hero tối — Header render bên trong để đè lên nền tối, tránh 2 header */}
      <HeroSection catalog={catalog} />

      {/* B. Section catalog */}
      <section id="catalog" className="bg-canvas pb-[76px] pt-[76px]">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Gói phổ biến</Eyebrow>
              <h2 className="mt-2 text-[34px] font-bold text-ink">Chọn điểm đến của bạn</h2>
            </div>
          </div>

          <div className="mt-6 max-w-sm">
            <SearchInput
              value={catalog.search}
              onChange={(event) => catalog.setSearch(event.target.value)}
              placeholder="Tìm theo tên quốc gia…"
              aria-label="Tìm kiếm quốc gia"
            />
          </div>

          <div className="mt-6">
            {catalog.filteredGroups.length === 0 ? (
              <Card className="space-y-3 p-10 text-center">
                <Globe className="mx-auto h-12 w-12 text-slate-mute" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Không tìm thấy quốc gia phù hợp</h3>
                <p className="text-xs text-slate-mute">Thử một tên quốc gia khác.</p>
                <Button type="button" onClick={() => catalog.setSearch("")}>
                  Xem tất cả quốc gia
                </Button>
              </Card>
            ) : (
              <>
                <div ref={catalog.gridRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {catalog.visibleGroups.map((group, index) => {
                    // Chỉ ô của lượt "Xem thêm" vừa bấm mới chạy hiệu ứng.
                    // Gắn cho cả lưới thì mỗi lần bấm toàn bộ ô cũ cũng
                    // nhấp nháy lại, trông như trang vừa tải lại.
                    const isNew = catalog.revealedFrom !== null && index >= catalog.revealedFrom;
                    return (
                      <CountryTile
                        key={group.key}
                        group={group}
                        href={`/products/${group.key}`}
                        className={isNew ? "al-card-in" : undefined}
                        // Lệch nhau 55ms để các ô hiện nối tiếp chứ không ập
                        // vào cùng lúc; cả lượt 18 ô hết khoảng 1 giây.
                        style={
                          isNew
                            ? { animationDelay: `${(index - (catalog.revealedFrom ?? 0)) * 55}ms` }
                            : undefined
                        }
                      />
                    );
                  })}
                </div>

                {catalog.isPaginated && (
                  <div className="mt-9 flex flex-col items-center gap-3">
                    {/* Cố ý KHÔNG dùng aria-live: con số này đổi theo từng ký tự gõ
                        vào ô tìm kiếm, để live region sẽ đọc liên tục rất phiền.
                        Phản hồi cho "Xem thêm" đã do việc chuyển focus đảm nhiệm. */}
                    <p className="al-tabular text-[12.5px] text-slate-mute">
                      Đang xem {catalog.visibleGroups.length} trong {catalog.filteredGroups.length} quốc gia
                    </p>
                    {catalog.nextBatchSize > 0 && (
                      <Button type="button" variant="outline" size="lg" onClick={catalog.showMore}>
                        Xem thêm {catalog.nextBatchSize} quốc gia
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <ContactFab />
      </section>

      {/* C. Section "Đơn giản 3 bước" */}
      <HowItWorksSection />

      {/* E. Câu hỏi thường gặp */}
      <FaqSection />
    </>
  );
}
