"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag, Lock, ArrowRight, Check, Wallet } from "lucide-react";
import { useCart } from "@/contexts/cart-context";
import { useSession } from "@/contexts/session-context";
import { useWallet } from "@/contexts/wallet-context";
import { ordersApi } from "@/apis/orders.api";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge, Button, Spinner } from "@/components/ui";
import type { PaymentMethod } from "@/types/order";

/** Backend chỉ có một phương thức hợp lệ nên vẫn gửi giá trị này lên API —
 *  việc trừ vào ví điểm thay vì "thanh toán trực tiếp" chỉ là hành vi phía
 *  trình duyệt (xem wallet-context), không đổi hợp đồng API. */
const PAYMENT_METHOD: PaymentMethod = "bank_transfer";

export function CartDrawer() {
  const cart = useCart();
  const session = useSession();
  const wallet = useWallet();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!cart.isOpen) return null;

  const hasEnoughPoints = wallet.canAfford(cart.totalVnd);

  const checkout = async () => {
    if (!session.user) {
      cart.close();
      router.push("/login?next=%2F");
      return;
    }
    if (!hasEnoughPoints) {
      setError("Số dư điểm không đủ để thanh toán. Vui lòng nạp thêm điểm trong Hồ sơ.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await ordersApi.create({
        items: cart.items.map((i) => ({ simPlanId: i.simPlanId, quantity: i.quantity })),
        paymentMethod: PAYMENT_METHOD,
      });
      wallet.spend(cart.totalVnd);
      cart.clear();
      setSuccess(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Đặt hàng thất bại, vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={cart.close} />

      <div className="fixed inset-y-0 right-0 flex w-full max-w-[420px] pl-10">
        <div className="flex w-full flex-col border-l border-line bg-surface shadow-e3">
          <div className="flex items-center justify-between border-b border-line p-5">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-brand" aria-hidden="true" />
              <h2 className="text-[17px] font-bold text-ink">Giỏ hàng eSIM</h2>
              <Badge variant="brand">{cart.count}</Badge>
            </div>
            <button
              type="button"
              onClick={cart.close}
              aria-label="Đóng giỏ hàng"
              className="rounded-md p-1.5 text-slate-mute hover:bg-line-2"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="al-scroll flex-1 space-y-4 overflow-y-auto p-5">
            {success ? (
              <div className="space-y-3 py-16 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#e7f8f1] text-[#047857]">
                  <Check className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="text-sm font-bold text-[#047857]">Đã đặt hàng thành công!</p>
                <p className="mx-auto max-w-xs text-[12.5px] text-slate-mute">
                  Đơn hàng đang chờ xác nhận thanh toán. eSIM sẽ xuất hiện trong tài khoản của bạn sau khi admin xác
                  nhận.
                </p>
                <Button
                  variant="default"
                  onClick={() => {
                    cart.close();
                    setSuccess(false);
                    router.push("/account/orders");
                  }}
                >
                  Xem đơn hàng
                </Button>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="space-y-3 py-16 text-center">
                <ShoppingBag className="mx-auto h-12 w-12 text-line" aria-hidden="true" />
                <p className="text-sm font-semibold text-ink">Giỏ hàng của bạn đang trống</p>
                <p className="text-[12.5px] text-slate-mute">Chọn một gói cước eSIM từ danh mục để bắt đầu mua hàng.</p>
                <Button variant="outline" onClick={cart.close}>
                  Tiếp tục mua sắm
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div key={item.simPlanId} className="flex gap-3.5 rounded-md border border-line p-3.5">
                    <span
                      aria-hidden="true"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border border-line bg-[#f3f5fb] text-[21px]"
                    >
                      {item.flag}
                    </span>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-semibold text-ink">{item.title}</h4>
                          <span className="text-[12.5px] text-slate-mute">
                            {item.dataAmount} · {item.validityDays} ngày
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => cart.removeItem(item.simPlanId)}
                          aria-label="Xoá khỏi giỏ"
                          className="shrink-0 text-[#be123c] transition-opacity hover:opacity-70"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-brand">{toVnd(item.priceVnd * item.quantity)}</span>
                        <div className="inline-flex overflow-hidden rounded-[10px] border border-line">
                          <button
                            type="button"
                            onClick={() => cart.updateQuantity(item.simPlanId, item.quantity - 1)}
                            className="grid h-8 w-8 place-items-center text-slate-ink hover:bg-line-2"
                            aria-label="Giảm số lượng"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="grid h-8 min-w-[32px] place-items-center text-[13px] font-semibold text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => cart.updateQuantity(item.simPlanId, item.quantity + 1)}
                            className="grid h-8 w-8 place-items-center text-slate-ink hover:bg-line-2"
                            aria-label="Tăng số lượng"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Không còn lựa chọn giữa nhiều phương thức — thanh toán luôn
                    trừ vào ví điểm nên hiển thị dạng thông tin số dư, không
                    phải nút bấm. */}
                <div className="space-y-2 pt-2">
                  <p className="text-[13px] font-semibold text-ink">Thanh toán</p>
                  <div
                    className={cn(
                      "flex items-start gap-2.5 rounded-[12px] border-[1.5px] px-3 py-3",
                      hasEnoughPoints ? "border-brand-2 bg-[#f7f8ff]" : "border-[#fbd5dc] bg-[#feecef]",
                    )}
                  >
                    <Wallet
                      className={cn("mt-0.5 h-4 w-4 shrink-0", hasEnoughPoints ? "text-brand" : "text-[#be123c]")}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className={cn("text-[12.5px] font-semibold", hasEnoughPoints ? "text-brand" : "text-[#9f1239]")}>
                        Trừ vào ví điểm — số dư {toVnd(wallet.balanceVnd)}
                      </p>
                      {hasEnoughPoints ? (
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-mute">
                          eSIM được giao qua mã QR ngay sau khi thanh toán, không có hình thức trả khi nhận hàng.
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#9f1239]">
                          Không đủ điểm, cần nạp thêm {toVnd(cart.totalVnd - wallet.balanceVnd)}.{" "}
                          <Link href="/account/payment-methods" className="underline" onClick={cart.close}>
                            Nạp tiền
                          </Link>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {session.ready && !session.user && (
                  <div className="flex items-center gap-2 rounded-[12px] border border-[#fde7c2] bg-[#fef3e2] p-3 text-[13px] text-[#b45309]">
                    <Lock className="h-4 w-4 shrink-0" aria-hidden="true" /> Bạn cần đăng nhập để hoàn tất thanh toán.
                  </div>
                )}
                {error && (
                  <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                    {error}
                  </div>
                )}
              </div>
            )}
          </div>

          {!success && cart.items.length > 0 && (
            <div className="space-y-3 border-t border-line bg-surface p-5">
              <div className="flex justify-between text-[16.5px] font-bold text-ink">
                <span>Tổng cộng:</span>
                <span className="text-brand">{toVnd(cart.totalVnd)}</span>
              </div>

              <Button
                variant="brand"
                size="lg"
                className="w-full"
                onClick={checkout}
                disabled={pending || (session.ready && !!session.user && !hasEnoughPoints)}
              >
                {pending ? (
                  <>
                    <Spinner size={16} /> Đang đặt hàng...
                  </>
                ) : session.ready && !session.user ? (
                  <>
                    <Lock className="h-4 w-4" aria-hidden="true" /> Đăng nhập để thanh toán
                  </>
                ) : !hasEnoughPoints ? (
                  <>
                    <Wallet className="h-4 w-4" aria-hidden="true" /> Không đủ điểm
                  </>
                ) : (
                  <>
                    Thanh toán bằng điểm <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
              <p className="text-center text-[11px] text-slate-mute">
                Đã trừ điểm — đơn hàng chờ admin xác nhận và cấp eSIM.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
