"use client";

import { ArrowUp } from "lucide-react";
import { scrollToId } from "@/lib/scroll";
import { useScrolledPast } from "@/hooks/use-scrolled-past";

/** Ngưỡng hiện nút: qua khỏi hero (chiếm trọn màn hình) là lúc danh sách gói
 *  cước bắt đầu dài ra và người dùng mới cần đường quay lại. */
const SHOW_AFTER_PX = 700;

/**
 * Nút quay lại đầu danh sách gói cước.
 *
 * Đưa về `#catalog` chứ không phải đỉnh trang: người đang cuộn giữa danh sách
 * muốn quay lại chỗ chọn bộ lọc, không phải xem lại hero.
 *
 * Chỉ render khi đã cuộn đủ xa — để nguyên trong DOM với `opacity-0` thì bàn
 * phím vẫn tab được vào một nút vô hình.
 */
export function BackToTop() {
  const visible = useScrolledPast(SHOW_AFTER_PX);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => scrollToId("catalog")}
      aria-label="Quay lại đầu danh sách gói cước"
      // Nằm ngay trên nút giỏ hàng: giỏ cao 54px, đáy 20px -> nút này bắt đầu
      // từ 84px. Cộng safe-area cho iPhone dùng cử chỉ, giống nút giỏ.
      className="al-fade-up fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-5 z-40 grid h-[44px] w-[44px] place-items-center rounded-full border border-line bg-surface text-slate-ink shadow-e2 transition-colors hover:border-brand-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:bottom-[calc(5.75rem+env(safe-area-inset-bottom))] sm:right-7"
    >
      <ArrowUp className="h-[19px] w-[19px]" aria-hidden="true" />
    </button>
  );
}
