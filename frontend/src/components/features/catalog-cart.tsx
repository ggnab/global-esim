"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/cart-context";

/**
 * Nút giỏ hàng nổi ở góc dưới bên phải trang chủ.
 *
 * Cố ý chỉ là một nút: nội dung giỏ nằm trong `CartDrawer`, bấm mới mở ra. Bày
 * sẵn danh sách gói ra màn hình khiến trang chủ phải nhường chỗ cho thứ mà phần
 * lớn khách chưa dùng tới.
 *
 * `fixed` chứ không `sticky` vì nút không thuộc cột nào của lưới — nó bám theo
 * khung nhìn suốt cả trang, kể cả khi đã cuộn qua hết danh sách gói cước.
 */
export function CatalogCart() {
  const cart = useCart();

  return (
    <button
      type="button"
      onClick={cart.open}
      aria-label={cart.count > 0 ? `Mở giỏ hàng, đang có ${cart.count} gói` : "Mở giỏ hàng, đang trống"}
      // env(safe-area-inset-bottom): trên iPhone dùng cử chỉ, đáy màn hình có
      // thanh home che mất — không cộng thêm thì nút nằm ngay dưới nó.
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-40 grid h-[54px] w-[54px] place-items-center rounded-full bg-[linear-gradient(120deg,var(--color-brand),var(--color-brand-2)_60%,var(--color-aqua))] text-white shadow-brand transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand active:scale-95 sm:bottom-7 sm:right-7"
    >
      <ShoppingBag className="h-[21px] w-[21px]" aria-hidden="true" />

      {cart.count > 0 && (
        <span
          aria-hidden="true"
          className="al-tabular absolute -right-1 -top-1 grid h-[23px] min-w-[23px] place-items-center rounded-full border-2 border-canvas bg-ink px-1 text-[11.5px] font-bold text-white"
        >
          {cart.count}
        </span>
      )}
    </button>
  );
}
