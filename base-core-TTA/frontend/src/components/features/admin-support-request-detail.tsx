"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, RotateCcw } from "lucide-react";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { useSupportThreadSocket } from "@/hooks/use-support-thread-socket";
import { SupportChat } from "@/components/features/support-chat";
import { Badge, Button, Card, Spinner } from "@/components/ui";
import type { SupportRequest, SupportRequestStatus } from "@/types/support";

const STATUS_LABEL: Record<SupportRequestStatus, string> = { open: "Đang xử lý", resolved: "Đã giải quyết" };
const STATUS_VARIANT: Record<SupportRequestStatus, "warning" | "success"> = { open: "warning", resolved: "success" };

/** Box chat của một yêu cầu hỗ trợ, nhìn từ phía admin — thêm nút đổi trạng
 *  thái mà bên khách không có. Dùng chung cho cả trang "Tin nhắn" và "Yêu
 *  cầu hỗ trợ" — `backHref`/`backLabel` đổi theo nơi mở vào để nút quay lại
 *  đúng danh sách đang xem, không cố định về một trang. */
export function AdminSupportRequestDetail({
  id,
  backHref = "/admin/support-requests",
  backLabel = "Về danh sách yêu cầu",
}: {
  id: string;
  backHref?: string;
  backLabel?: string;
}) {
  const [request, setRequest] = useState<SupportRequest | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const load = () => {
    supportRequestsApi
      .adminGet(id)
      .then(setRequest)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể tải yêu cầu."));
  };

  useEffect(load, [id]);

  // Khách nhắn thêm trong lúc admin đang mở trang thì thấy ngay, khỏi cần
  // tải lại — cùng cơ chế join phòng như bên khách hàng/khung chat nổi.
  useSupportThreadSocket(id, setRequest);

  const send = async (body: string) => {
    setSending(true);
    try {
      setRequest(await supportRequestsApi.adminAddMessage(id, body));
    } finally {
      setSending(false);
    }
  };

  const toggleStatus = async () => {
    if (!request) return;
    setTogglingStatus(true);
    try {
      setRequest(await supportRequestsApi.adminSetStatus(id, request.status === "open" ? "resolved" : "open"));
    } finally {
      setTogglingStatus(false);
    }
  };

  return (
    <>
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-ink hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {backLabel}
      </Link>

      {error && (
        <div role="alert" className="mb-4 rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
          {error}
        </div>
      )}

      {!request && !error && (
        <div className="flex justify-center py-16">
          <Spinner size={28} />
        </div>
      )}

      {request && (
        <Card className="flex h-[calc(100vh-230px)] min-h-[520px] flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-2 p-4">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink">
                {request.orderId ? <span className="font-mono">Đơn #{request.orderId.slice(-8)}</span> : "Trò chuyện chung"}
              </p>
              <p className="truncate font-mono text-[11.5px] text-slate-mute">Khách {request.userId}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <Badge variant={STATUS_VARIANT[request.status]}>{STATUS_LABEL[request.status]}</Badge>
              <Button type="button" variant="outline" size="sm" disabled={togglingStatus} onClick={toggleStatus}>
                {togglingStatus ? (
                  <Spinner size={14} />
                ) : request.status === "open" ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {request.status === "open" ? "Đánh dấu đã giải quyết" : "Mở lại"}
              </Button>
            </div>
          </div>
          <SupportChat messages={request.messages} viewerRole="admin" onSend={send} sending={sending} />
        </Card>
      )}
    </>
  );
}
