"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { useSupportThreadSocket } from "@/hooks/use-support-thread-socket";
import { SupportChat } from "@/components/features/support-chat";
import { Badge, Card, Spinner } from "@/components/ui";
import type { SupportRequest, SupportRequestStatus } from "@/types/support";

const STATUS_LABEL: Record<SupportRequestStatus, string> = { open: "Đang xử lý", resolved: "Đã giải quyết" };
const STATUS_VARIANT: Record<SupportRequestStatus, "warning" | "success"> = { open: "warning", resolved: "success" };

/** Box chat của một yêu cầu hỗ trợ, nhìn từ phía khách hàng. */
export function SupportRequestDetail({ id }: { id: string }) {
  const [request, setRequest] = useState<SupportRequest | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    supportRequestsApi
      .getMine(id)
      .then(setRequest)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể tải yêu cầu."));
  }, [id]);

  // Admin trả lời trong lúc trang đang mở thì thấy ngay, khỏi cần tải lại.
  useSupportThreadSocket(id, setRequest);

  const send = async (body: string) => {
    setSending(true);
    try {
      setRequest(await supportRequestsApi.addMyMessage(id, body));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Link
        href="/account/support"
        className="mb-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-ink hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Về danh sách yêu cầu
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
          <div className="flex items-center justify-between gap-3 border-b border-line-2 p-4">
            <p className="text-[13px] font-semibold text-ink">
              {request.orderId ? <span className="font-mono">Đơn #{request.orderId.slice(-8)}</span> : "Trò chuyện chung"}
            </p>
            <Badge variant={STATUS_VARIANT[request.status]}>{STATUS_LABEL[request.status]}</Badge>
          </div>
          <SupportChat
            messages={request.messages}
            viewerRole="customer"
            onSend={send}
            sending={sending}
            disabled={request.status === "resolved"}
          />
        </Card>
      )}
    </>
  );
}
