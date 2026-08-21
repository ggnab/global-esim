"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { LifeBuoy, MessageCircle } from "lucide-react";
import { ordersApi } from "@/apis/orders.api";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Select, Spinner } from "@/components/ui";
import type { Order } from "@/types/order";
import type { SupportRequest, SupportRequestStatus } from "@/types/support";

const STATUS_LABEL: Record<SupportRequestStatus, string> = { open: "Đang xử lý", resolved: "Đã giải quyết" };
const STATUS_VARIANT: Record<SupportRequestStatus, "warning" | "success"> = { open: "warning", resolved: "success" };

export default function SupportPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [requests, setRequests] = useState<SupportRequest[] | null>(null);
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    ordersApi.mine().then(setOrders).catch(() => setOrders([]));
    supportRequestsApi.mine().then(setRequests).catch(() => setRequests([]));
  };

  useEffect(load, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderId || !message.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await supportRequestsApi.create({ orderId, message: message.trim() });
      setMessage("");
      setOrderId("");
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể gửi yêu cầu.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold text-ink">Yêu cầu hỗ trợ</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Gửi yêu cầu hỗ trợ theo đơn hàng và trò chuyện trực tiếp với đội ngũ AirLink.</p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-brand" aria-hidden="true" /> Gửi yêu cầu mới
            </CardTitle>
            <CardDescription>Chọn đơn hàng cần hỗ trợ và mô tả vấn đề bạn gặp phải.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            {error && (
              <div role="alert" className="rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="order" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Đơn hàng
              </label>
              {orders === null ? (
                <Spinner size={16} />
              ) : orders.length === 0 ? (
                <p className="text-[13px] text-slate-mute">Bạn chưa có đơn hàng nào để yêu cầu hỗ trợ.</p>
              ) : (
                <Select id="order" required value={orderId} onChange={(e) => setOrderId(e.target.value)}>
                  <option value="">Chọn đơn hàng…</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.id.slice(-8)} · {o.items[0]?.planTitle ?? "Đơn hàng"}
                    </option>
                  ))}
                </Select>
              )}
            </div>

            <div>
              <label htmlFor="message" className="mb-1.5 block text-[13px] font-semibold text-ink">
                Nội dung
              </label>
              <textarea
                id="message"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mô tả vấn đề bạn đang gặp…"
                className="w-full resize-none rounded-[11px] border border-line bg-surface p-2.5 text-sm text-ink outline-none transition-all placeholder:text-slate-mute focus-visible:border-brand-2 focus-visible:ring-4 focus-visible:ring-brand-2/12"
              />
            </div>

            <Button type="submit" variant="brand" disabled={submitting || !orders?.length}>
              {submitting ? "Đang gửi…" : "Gửi yêu cầu"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Yêu cầu đã gửi</CardTitle>
        </CardHeader>
        <CardContent>
          {requests === null ? (
            <div className="flex justify-center py-8">
              <Spinner size={24} />
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <MessageCircle className="h-6 w-6 text-slate-mute" aria-hidden="true" />
              <p className="text-[13px] text-slate-mute">Bạn chưa gửi yêu cầu hỗ trợ nào.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => {
                const last = r.messages[r.messages.length - 1];
                return (
                  <Link
                    key={r.id}
                    href={`/account/support/${r.id}`}
                    className="block rounded-lg border border-line bg-surface p-4 shadow-e1 transition-colors hover:border-brand-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[12px] font-semibold text-slate-mute">
                        {r.orderId ? <span className="font-mono">Đơn #{r.orderId.slice(-8)}</span> : "Trò chuyện chung"}
                      </p>
                      <Badge variant={STATUS_VARIANT[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                    </div>
                    {last && (
                      <p className="mt-1.5 truncate text-[13px] text-ink">
                        <span className="font-semibold">{last.senderName}:</span> {last.body}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
