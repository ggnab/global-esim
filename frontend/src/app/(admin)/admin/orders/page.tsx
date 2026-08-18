"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, PackageSearch, XCircle } from "lucide-react";
import { useAdminOrders } from "@/hooks/use-admin-orders";
import { ordersApi } from "@/apis/orders.api";
import { toVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  Badge,
  BadgeDot,
  Button,
  Card,
  CardContent,
  Eyebrow,
  SearchInput,
  Spinner,
  Table,
  TableEmpty,
  TableWrap,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import type { Order, OrderStatus } from "@/types/order";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  cancelled: "Đã huỷ",
};

const STATUS_VARIANT: Record<OrderStatus, "warning" | "success" | "danger"> = {
  pending_payment: "warning",
  paid: "success",
  cancelled: "danger",
};

// Giữ nhãn "cod" dù hệ thống đã bỏ hình thức này: đơn đặt trước lúc gỡ vẫn
// mang giá trị đó, xoá nhãn đi thì bảng đơn hiện ra chuỗi thô "cod".
const PAYMENT_LABEL: Record<string, string> = { bank_transfer: "Chuyển khoản", cod: "COD (đã ngừng)" };

const fmtDate = (iso: string) => new Date(iso).toLocaleString("vi-VN");

/** Sinh danh sách nút trang, rút gọn bằng "…" khi có nhiều trang. */
function getPageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set([1, 2, total - 1, total, current - 1, current, current + 1]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}

/** Order không có tên/email khách — chỉ có userId, nên avatar + nhãn dựa trên đó. */
function CustomerCell({ userId }: { userId: string }) {
  const initials = userId.slice(0, 2).toUpperCase();
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#22d3ee)] text-[10px] font-bold text-white">
        {initials}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-ink">Khách hàng</p>
        <p className="truncate font-mono text-[11.5px] text-slate-mute">{userId}</p>
      </div>
    </div>
  );
}

function PlanCell({ order }: { order: Order }) {
  const first = order.items[0];
  if (!first) return <span className="text-slate-mute">—</span>;
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-base">{first.flag ?? "🌐"}</span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-ink">{first.planTitle}</p>
        {order.items.length > 1 && <p className="text-[11px] text-slate-mute">+{order.items.length - 1} gói khác</p>}
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  const { result, loading, error, page, setPage, status, setStatus, pendingId, confirmPayment, cancelOrder } = useAdminOrders();
  const [summary, setSummary] = useState<Record<OrderStatus, number> | null>(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    ordersApi.adminSummary().then(setSummary).catch(() => undefined);
  }, [result]);

  useEffect(() => {
    setSelectedId(null);
  }, [status, page]);

  const filteredItems = useMemo(() => {
    const items = result?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((o) => o.id.toLowerCase().includes(q));
  }, [result, search]);

  const selectedOrder = useMemo(
    () => result?.items.find((o) => o.id === selectedId) ?? null,
    [result, selectedId],
  );

  const totalCount = summary ? summary.pending_payment + summary.paid + summary.cancelled : undefined;

  const segments: { id: OrderStatus | ""; label: string; count?: number }[] = [
    { id: "", label: "Tất cả", count: totalCount },
    { id: "pending_payment", label: "Chờ thanh toán", count: summary?.pending_payment },
    { id: "paid", label: "Đã thanh toán", count: summary?.paid },
    { id: "cancelled", label: "Đã huỷ", count: summary?.cancelled },
  ];

  const pagination = result?.pagination;
  const from = pagination && pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const to = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <Eyebrow>Bán hàng</Eyebrow>
            <h1 className="mt-1 text-2xl font-bold text-ink">Đơn hàng</h1>
          </div>
          {summary && summary.pending_payment > 0 && (
            <Badge variant="warning">
              <BadgeDot /> {summary.pending_payment} đơn chờ xử lý
            </Badge>
          )}
        </div>
        <div className="w-full sm:w-[280px]">
          <SearchInput
            placeholder="Tìm theo mã đơn…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Tìm theo mã đơn"
          />
        </div>
      </div>

      {/* Không có component Segmented dùng chung sẵn — dựng tương đương bằng nút, giữ đúng bố cục/màu thiết kế. */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-line bg-surface p-1 shadow-e1">
        {segments.map((seg) => {
          const active = status === seg.id;
          return (
            <button
              key={seg.id || "all"}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setStatus(seg.id);
                setPage(1);
              }}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-semibold transition-colors",
                active ? "bg-ink text-white" : "text-slate-ink hover:bg-line-2",
              )}
            >
              {seg.label}
              {seg.count !== undefined && (
                <span
                  className={cn(
                    "al-tabular rounded-full px-1.5 text-[11px]",
                    active ? "bg-white/20 text-white" : "bg-line-2 text-slate-mute",
                  )}
                >
                  {seg.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#fbd5dc] bg-[#feecef] p-3 text-xs text-[#9f1239]">
          {error}
        </div>
      )}

      {loading && !result && (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      )}

      {result && (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-e1">
            <TableWrap>
              <Table>
                <caption className="sr-only">Danh sách đơn hàng, khách hàng, gói eSIM, giá trị và trạng thái xử lý</caption>
                <THead>
                  <TR>
                    <TH>Mã đơn</TH>
                    <TH>Khách hàng</TH>
                    <TH>Gói</TH>
                    <TH>Thanh toán</TH>
                    <TH className="text-right">Giá trị</TH>
                    <TH>Trạng thái</TH>
                    <TH>Thời gian</TH>
                  </TR>
                </THead>
                <TBody>
                  {filteredItems.length === 0 && <TableEmpty colSpan={7}>Không có đơn hàng nào phù hợp.</TableEmpty>}
                  {filteredItems.map((order) => (
                    <TR
                      key={order.id}
                      role="button"
                      tabIndex={0}
                      aria-selected={selectedId === order.id}
                      onClick={() => setSelectedId(order.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setSelectedId(order.id);
                      }}
                      className={cn("cursor-pointer", selectedId === order.id && "bg-[#f7f8ff]")}
                    >
                      <TD className="font-mono font-semibold text-ink">#{order.id.slice(-8)}</TD>
                      <TD>
                        <CustomerCell userId={order.userId} />
                      </TD>
                      <TD>
                        <PlanCell order={order} />
                      </TD>
                      <TD className="text-slate-ink">{PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}</TD>
                      <TD className="al-tabular text-right font-semibold text-ink">{toVnd(order.totalVnd)}</TD>
                      <TD>
                        <Badge variant={STATUS_VARIANT[order.status]}>
                          <BadgeDot /> {STATUS_LABEL[order.status]}
                        </Badge>
                      </TD>
                      <TD className="text-slate-mute">{fmtDate(order.createdAt)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrap>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-2 px-4 py-3.5 text-[13px]">
                <p className="al-tabular text-slate-mute">
                  Hiển thị {from}–{to} trong tổng {pagination.total} đơn
                </p>
                <div className="flex items-center gap-1.5">
                  {getPageNumbers(pagination.page, pagination.totalPages).map((p, i) =>
                    p === "…" ? (
                      <span key={`ellipsis-${i}`} className="px-1 text-slate-mute">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        aria-current={p === pagination.page ? "page" : undefined}
                        onClick={() => setPage(p)}
                        className={cn(
                          "al-tabular h-[30px] w-[30px] rounded-[9px] border border-line text-[12.5px] font-semibold transition-colors",
                          p === pagination.page ? "border-ink bg-ink text-white" : "bg-surface text-slate-ink hover:bg-line-2",
                        )}
                      >
                        {p}
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="xl:sticky xl:top-5">
            {!selectedOrder && (
              <Card>
                <CardContent className="flex flex-col items-center gap-2.5 py-12 text-center">
                  <PackageSearch className="h-7 w-7 text-slate-mute" aria-hidden="true" />
                  <p className="text-sm font-semibold text-ink">Chọn một đơn để xem chi tiết</p>
                  <p className="text-[12.5px] text-slate-mute">Bấm vào một dòng trong bảng bên trái để xem thông tin đầy đủ.</p>
                </CardContent>
              </Card>
            )}

            {selectedOrder && <OrderDrawer order={selectedOrder} pendingId={pendingId} onConfirm={confirmPayment} onCancel={cancelOrder} onClose={() => setSelectedId(null)} />}
          </div>
        </div>
      )}
    </div>
  );
}

function OrderDrawer({
  order,
  pendingId,
  onConfirm,
  onCancel,
  onClose,
}: {
  order: Order;
  pendingId: string | null;
  onConfirm: (orderId: string) => void;
  onCancel: (orderId: string) => void;
  onClose: () => void;
}) {
  const isPending = pendingId === order.id;
  const firstItem = order.items[0];

  const fields: { label: string; value: string }[] = [
    { label: "Phương thức thanh toán", value: PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod },
    { label: "Tổng tiền", value: toVnd(order.totalVnd) },
    { label: "Ngày tạo", value: fmtDate(order.createdAt) },
  ];
  if (order.paidAt) fields.push({ label: "Ngày thanh toán", value: fmtDate(order.paidAt) });
  if (order.cancelledAt) fields.push({ label: "Ngày huỷ", value: fmtDate(order.cancelledAt) });

  const secondMilestone =
    order.status === "cancelled"
      ? { label: "Đơn đã bị huỷ", at: order.cancelledAt, done: true }
      : { label: "Xác nhận thanh toán", at: order.paidAt, done: Boolean(order.paidAt) };

  const timeline = [{ label: "Đơn được tạo", at: order.createdAt, done: true }, secondMilestone];

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-e2">
      <div className="flex items-start justify-between gap-3 border-b border-line-2 p-5">
        <div className="min-w-0">
          <p className="font-mono text-[12.5px] font-semibold text-slate-mute">#{order.id.slice(-8)}</p>
          <p className="mt-0.5 truncate text-[18px] font-bold text-ink">{firstItem?.planTitle ?? "Đơn hàng"}</p>
          <div className="mt-2">
            <Badge variant={STATUS_VARIANT[order.status]}>
              <BadgeDot /> {STATUS_LABEL[order.status]}
            </Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết đơn hàng"
          className="shrink-0 grid h-8 w-8 place-items-center rounded-[9px] text-slate-mute hover:bg-line-2 hover:text-ink"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-5">
        <CustomerCell userId={order.userId} />

        <div className="mt-4">
          {fields.map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-3 border-b border-line-2 py-2.5 text-[13px]">
              <span className="text-slate-mute">{f.label}</span>
              <span className="al-tabular font-semibold text-ink">{f.value}</span>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-mute">Sản phẩm trong đơn</p>
          <div className="mt-2 space-y-2">
            {order.items.map((item) => (
              <div key={item.simPlanId} className="flex items-center gap-2.5 text-[13px]">
                <span className="shrink-0">{item.flag ?? "🌐"}</span>
                <span className="min-w-0 flex-1 truncate text-ink">{item.planTitle}</span>
                <span className="al-tabular shrink-0 text-slate-mute">x{item.quantity}</span>
                <span className="al-tabular shrink-0 font-semibold text-ink">{toVnd(item.priceVnd * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-mute">Dòng thời gian</p>
          <div className="mt-1">
            {timeline.map((step) => (
              <div key={step.label} className="flex gap-3 py-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 h-[9px] w-[9px] shrink-0 rounded-full"
                  style={{
                    backgroundColor: step.done ? "#10b981" : "#cbd2e2",
                    boxShadow: "0 0 0 3px #fff, 0 0 0 4.5px currentColor",
                    color: step.done ? "#10b981" : "#cbd2e2",
                  }}
                />
                <div className="min-w-0">
                  <p className={cn("text-[13px] font-semibold", step.done ? "text-ink" : "text-slate-mute")}>{step.label}</p>
                  <p className="text-[11.5px] text-slate-mute">{step.at ? fmtDate(step.at) : "Chưa xảy ra"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {order.status === "pending_payment" && (
          <div className="mt-5 flex gap-2.5">
            <Button className="flex-1" onClick={() => onConfirm(order.id)} disabled={isPending}>
              {isPending ? <Spinner size={14} className="text-white" /> : <CheckCircle2 size={15} aria-hidden="true" />}
              Xác nhận thanh toán
            </Button>
            <Button variant="outline" onClick={() => onCancel(order.id)} disabled={isPending}>
              {isPending ? <Spinner size={14} /> : <XCircle size={15} aria-hidden="true" />}
              Huỷ đơn
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
