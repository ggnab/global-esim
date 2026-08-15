"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, Package } from "lucide-react";
import { ordersApi } from "@/apis/orders.api";
import { toVnd } from "@/lib/format";
import { Badge, BadgeDot, Spinner } from "@/components/ui";
import type { Order } from "@/types/order";

export function AdminOrderPopover() {
  const [open, setOpen] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const load = () => {
    ordersApi
      .adminList(1, 5, "pending_payment")
      .then((res) => setOrders(res.items))
      .catch(() => setOrders([]));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const confirm = async (orderId: string) => {
    setConfirmingId(orderId);
    try {
      await ordersApi.adminConfirmPayment(orderId);
      load();
    } finally {
      setConfirmingId(null);
    }
  };

  const pendingCount = orders?.length ?? 0;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Đơn hàng chờ xác nhận"
        aria-expanded={open}
        className="relative grid h-[38px] w-[38px] place-items-center rounded-[10px] border border-line bg-surface shadow-e1 text-slate-ink transition-colors hover:bg-canvas"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {pendingCount > 0 && (
          <span
            aria-hidden="true"
            className="al-tabular absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#f43f5e] text-[9px] font-bold text-white"
          >
            {pendingCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[340px] rounded-lg border border-line bg-surface p-2 shadow-e3">
          <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-slate-mute">
            Đơn hàng chờ xác nhận
          </p>
          {orders === null && (
            <div className="flex justify-center py-6">
              <Spinner size={18} />
            </div>
          )}
          {orders?.length === 0 && (
            <p className="px-2 py-4 text-center text-xs text-slate-mute">Không có đơn hàng chờ xử lý.</p>
          )}
          <div className="al-scroll max-h-72 space-y-1 overflow-y-auto">
            {orders?.map((order) => (
              <div key={order.id} className="flex items-center gap-2.5 rounded-[11px] p-3 hover:bg-line-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[#fef3e2] text-[#b45309]">
                  <Package size={14} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[12px] font-semibold text-ink">#{order.id.slice(-8)}</p>
                  <p className="al-tabular truncate text-[11.5px] text-slate-mute">{toVnd(order.totalVnd)}</p>
                </div>
                <Badge variant="warning" className="shrink-0">
                  <BadgeDot /> Chờ thanh toán
                </Badge>
                <button
                  type="button"
                  onClick={() => confirm(order.id)}
                  disabled={confirmingId === order.id}
                  className="shrink-0 rounded-[9px] bg-ink px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-ink-2 disabled:opacity-50"
                >
                  {confirmingId === order.id ? <Spinner size={12} className="text-white" /> : "Xác nhận"}
                </button>
              </div>
            ))}
          </div>
          <Link
            href="/admin/orders"
            onClick={() => setOpen(false)}
            className="block border-t border-line-2 pt-2 pb-1 text-center text-[11.5px] font-semibold text-brand hover:text-brand-2"
          >
            Xem tất cả đơn hàng
          </Link>
        </div>
      )}
    </div>
  );
}
