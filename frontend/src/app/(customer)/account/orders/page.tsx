"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { esimsApi } from "@/apis/esims.api";
import { ordersApi } from "@/apis/orders.api";
import { QrCodeModal } from "@/components/features/qr-code-modal";
import { Badge, BadgeDot, Button, Card, FilterChip, SearchInput, Spinner } from "@/components/ui";
import { toVnd } from "@/lib/format";
import type { Order, OrderStatus, PurchasedEsim } from "@/types/order";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Chờ xác nhận thanh toán",
  paid: "Đã thanh toán",
  cancelled: "Đã huỷ",
};

const STATUS_BADGE_VARIANT: Record<OrderStatus, "warning" | "success" | "danger"> = {
  pending_payment: "warning",
  paid: "success",
  cancelled: "danger",
};

// Giữ nhãn "cod" dù hệ thống đã bỏ hình thức này: đơn đặt trước lúc gỡ vẫn
// mang giá trị đó, xoá nhãn đi thì bảng đơn hiện ra chuỗi thô "cod".
const PAYMENT_LABEL: Record<string, string> = { bank_transfer: "Chuyển khoản", cod: "COD (đã ngừng)" };

type StatusFilter = "ALL" | OrderStatus;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "pending_payment", label: "Đang xử lý" },
  { id: "paid", label: "Hoàn tất" },
  { id: "cancelled", label: "Đã huỷ" },
];

const PROGRESS_STEPS = ["Đã đặt", "Chờ thanh toán", "Cấp eSIM"];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [esims, setEsims] = useState<PurchasedEsim[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [qrEsim, setQrEsim] = useState<PurchasedEsim | null>(null);

  useEffect(() => {
    ordersApi
      .mine()
      .then(setOrders)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể tải đơn hàng."));
    // Cần esim theo orderId để mở QR ngay từ danh sách đơn hàng đã thanh toán.
    esimsApi.mine().then(setEsims).catch(() => undefined);
  }, []);

  const esimByOrderId = useMemo(() => {
    const map = new Map<string, PurchasedEsim>();
    esims.forEach((esim) => map.set(esim.orderId, esim));
    return map;
  }, [esims]);

  const filtered = (orders ?? []).filter((order) => {
    if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return order.id.toLowerCase().includes(q) || order.items.some((item) => item.planTitle.toLowerCase().includes(q));
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-[28px] font-extrabold text-ink">Đơn hàng</h1>
          <p className="mt-1 text-sm text-slate-ink">Lịch sử đặt hàng eSIM của bạn.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/">Mua eSIM mới</Link>
        </Button>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          placeholder="Tìm theo mã đơn hoặc tên gói…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="sm:max-w-xs"
        />
        <div className="flex gap-2">
          {STATUS_FILTERS.map((item) => (
            <FilterChip key={item.id} active={statusFilter === item.id} onClick={() => setStatusFilter(item.id)}>
              {item.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-line bg-[#feecef] p-3 text-xs text-[#be123c]">
          {error}
        </div>
      )}

      {!orders && !error && (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      )}

      {orders && orders.length === 0 && (
        <Card className="p-10 text-center">
          <p className="text-sm font-semibold text-ink">Bạn chưa có đơn hàng nào</p>
          <p className="mt-1.5 text-[12.5px] text-slate-mute">Đơn hàng của bạn sẽ hiển thị ở đây sau khi đặt mua eSIM.</p>
        </Card>
      )}

      {orders && orders.length > 0 && filtered.length === 0 && (
        <Card className="p-10 text-center">
          <p className="text-sm font-semibold text-ink">Không tìm thấy đơn hàng phù hợp</p>
          <p className="mt-1.5 text-[12.5px] text-slate-mute">Hãy thử từ khoá hoặc bộ lọc khác.</p>
        </Card>
      )}

      {filtered.map((order) => {
        const matchedEsim = esimByOrderId.get(order.id);
        return (
          <div key={order.id} className="mb-3.5 overflow-hidden rounded-lg border border-line bg-surface shadow-e1">
            <div className="flex flex-wrap items-center gap-5 border-b border-line-2 bg-[#fafbfe] px-5 py-3.5 text-[12.5px]">
              <div>
                <p className="text-slate-mute">Mã đơn</p>
                <p className="font-mono font-semibold text-ink">#{order.id.slice(-8)}</p>
              </div>
              <div>
                <p className="text-slate-mute">Ngày đặt</p>
                <p className="font-semibold text-ink">{new Date(order.createdAt).toLocaleString("vi-VN")}</p>
              </div>
              <div>
                <p className="text-slate-mute">Thanh toán</p>
                <p className="font-semibold text-ink">{PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}</p>
              </div>
              <div>
                <p className="text-slate-mute">Tổng tiền</p>
                <p className="font-semibold text-ink">{toVnd(order.totalVnd)}</p>
              </div>
              <Badge variant={STATUS_BADGE_VARIANT[order.status]} className="ml-auto">
                <BadgeDot /> {STATUS_LABEL[order.status]}
              </Badge>
            </div>

            <div>
              {order.items.map((item) => {
                const subtitleParts = [
                  item.carriers && item.carriers.length > 0 ? item.carriers.join(", ") : null,
                  `SL ${item.quantity}`,
                ].filter(Boolean);
                return (
                  // Màn hình hẹp: cờ + tên + giá + nút xếp một hàng chỉ còn
                  // chừng 90px cho tên gói, cắt cụt gần hết. flex-wrap đẩy nút
                  // xuống hàng riêng, tên gói lấy lại trọn bề ngang.
                  <div key={item.simPlanId} className="flex flex-wrap items-center gap-x-3.5 gap-y-3 px-5 py-4">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-[#f1f3f9] text-xl">
                      {item.flag ?? "🌐"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-ink">{item.planTitle}</p>
                      <p className="truncate text-[11.5px] text-slate-mute">{subtitleParts.join(" · ")}</p>
                    </div>
                    <p className="ml-auto shrink-0 text-[13px] font-bold text-ink">
                      {toVnd(item.priceVnd * item.quantity)}
                    </p>
                    {order.status === "paid" && matchedEsim ? (
                      <Button
                        type="button"
                        size="sm"
                        className="w-full shrink-0 sm:w-auto"
                        onClick={() => setQrEsim(matchedEsim)}
                      >
                        Xem mã QR
                      </Button>
                    ) : order.status === "cancelled" ? (
                      <Button size="sm" variant="outline" className="w-full shrink-0 sm:w-auto" asChild>
                        <Link href="/">Mua lại</Link>
                      </Button>
                    ) : (
                      <Button type="button" size="sm" variant="outline" className="w-full shrink-0 sm:w-auto">
                        Chi tiết
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {order.status === "pending_payment" && (
              <div className="al-scroll flex items-center gap-2 overflow-x-auto border-t border-line-2 px-5 py-4">
                {PROGRESS_STEPS.map((step, index) => {
                  const state = index === 0 ? "done" : index === 1 ? "current" : "upcoming";
                  return (
                    <div key={step} className="flex flex-1 items-center gap-2 last:flex-none">
                      <div className="flex flex-col items-center gap-1.5">
                        <span
                          className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                            state === "done"
                              ? "bg-mint text-white"
                              : state === "current"
                                ? "bg-[#f59e0b] text-white"
                                : "bg-[#e4e8f2] text-slate-mute"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span className="whitespace-nowrap text-[11px] font-semibold text-slate-ink">{step}</span>
                      </div>
                      {index < PROGRESS_STEPS.length - 1 && <span className="h-0.5 flex-1 bg-[#e4e8f2]" aria-hidden="true" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      <QrCodeModal esim={qrEsim} onClose={() => setQrEsim(null)} />
    </>
  );
}
