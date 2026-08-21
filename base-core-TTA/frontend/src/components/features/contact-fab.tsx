"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MessageCircle, X } from "lucide-react";
import { useSession } from "@/contexts/session-context";
import { supportRequestsApi } from "@/apis/support-requests.api";
import { useSupportThreadSocket } from "@/hooks/use-support-thread-socket";
import { SupportChat } from "@/components/features/support-chat";
import { Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SupportRequest } from "@/types/support";

/**
 * Nút liên hệ nổi — hiện ở mọi trang (trừ khu vực quản trị, nơi admin đã có
 * mục "Yêu cầu hỗ trợ" riêng để trả lời, không cần tự chat với chính mình).
 * Bấm vào mở khung chat trực tiếp với đội ngũ AirLink, dùng chung
 * `SupportChat` với trang tài khoản/trang quản trị — cùng một luồng tin
 * nhắn (không gắn đơn hàng), chỉ khác chỗ mở ra.
 */
export function ContactFab() {
  const pathname = usePathname() || "/";
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [thread, setThread] = useState<SupportRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !session.user) return;
    setLoading(true);
    supportRequestsApi
      .getWidget()
      .then(setThread)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [open, session.user]);

  // Admin trả lời trong lúc khung đang mở thì thấy ngay, khỏi cần đóng/mở lại.
  useSupportThreadSocket(thread?.id, setThread);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const send = async (body: string) => {
    setSending(true);
    try {
      setThread(await supportRequestsApi.sendWidgetMessage(body));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-40 sm:bottom-7 sm:right-7">
      {/* Cùng kiểu chuyển động mượt (translate + scale + opacity) như trước,
          chỉ đổi đối tượng từ hai nút Zalo/Messenger sang cả khung chat. */}
      <div
        ref={panelRef}
        aria-hidden={!open}
        className={cn(
          "absolute bottom-[calc(100%+14px)] right-0 flex max-h-[80vh] w-[320px] origin-bottom-right flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-e3 transition-all duration-300 [transition-timing-function:var(--al-ease-out)] sm:w-[360px]",
          open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0",
        )}
      >
        <div className="flex items-center justify-between gap-2 bg-[linear-gradient(120deg,var(--color-brand),var(--color-brand-2)_60%,var(--color-aqua))] px-4 py-3.5 text-white">
          <div className="min-w-0">
            <p className="text-[14px] font-bold">Hỗ trợ trực tuyến</p>
            <p className="text-[11.5px] text-white/70">Đội ngũ AirLink phản hồi trong ít phút</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Đóng khung chat"
            className="shrink-0 rounded-md p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!session.user ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <MessageCircle className="h-6 w-6 text-slate-mute" aria-hidden="true" />
            <p className="text-[13px] text-slate-mute">Đăng nhập để trò chuyện trực tiếp với đội ngũ hỗ trợ AirLink.</p>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-[10px] bg-brand px-4 py-2 text-[13px] font-semibold text-white"
            >
              Đăng nhập
            </Link>
          </div>
        ) : loading ? (
          <div className="flex flex-1 items-center justify-center py-12">
            <Spinner size={24} />
          </div>
        ) : (
          <SupportChat
            messages={thread?.messages ?? []}
            viewerRole="customer"
            onSend={send}
            sending={sending}
            placeholder="Nhập tin nhắn cho đội ngũ hỗ trợ…"
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Đóng khung chat hỗ trợ" : "Mở khung chat hỗ trợ"}
        aria-expanded={open}
        className="relative grid h-[54px] w-[54px] place-items-center rounded-full bg-[linear-gradient(120deg,var(--color-brand),var(--color-brand-2)_60%,var(--color-aqua))] text-white shadow-brand transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand active:scale-95"
      >
        {!open && <span aria-hidden="true" className="al-fab-pulse" />}
        {open ? (
          <X className="h-[21px] w-[21px]" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-[21px] w-[21px]" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
