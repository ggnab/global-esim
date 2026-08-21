"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { Button, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SupportMessage, SupportMessageSenderRole } from "@/types/support";

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
const dayKey = (iso: string) => new Date(iso).toDateString();

/** Mốc ngày dạng "Hôm nay" / "Hôm qua" / "T5 13/08/2026" — cùng cách Zalo
 *  gộp tin nhắn theo ngày, để không phải in đầy đủ ngày-giờ trên từng bong
 *  bóng chat (giờ mỗi bong bóng chỉ còn giờ:phút, gọn hơn nhiều). */
const fmtDaySeparator = (iso: string) => {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dayKey(iso) === today.toDateString()) return "Hôm nay";
  if (dayKey(iso) === yesterday.toDateString()) return "Hôm qua";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${WEEKDAYS[date.getDay()]} ${dd}/${mm}/${date.getFullYear()}`;
};

/**
 * Box chat dùng chung cho trang khách (`/account/support/[id]`), trang admin
 * dạng trang riêng (`/admin/support-requests/[id]`), và khung 2 cột kiểu
 * Zalo (`/admin/messages`) — chỉ khác `viewerRole` để quyết định tin nhắn
 * của ai canh phải/trái, còn lại cùng một giao diện lưu lịch sử trò chuyện.
 */
export function SupportChat({
  messages,
  viewerRole,
  onSend,
  sending = false,
  disabled = false,
  placeholder = "Nhập tin nhắn… (Enter để gửi, Shift+Enter xuống dòng)",
}: {
  messages: SupportMessage[];
  viewerRole: SupportMessageSenderRole;
  onSend: (body: string) => Promise<void> | void;
  sending?: boolean;
  /** true khi yêu cầu đã đóng — chỉ xem lại lịch sử, không nhắn tiếp được. */
  disabled?: boolean;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Tin nhắn mới (gửi đi hoặc nhận về qua realtime) luôn tự cuộn xuống —
  // không thì tin mới nằm dưới khung nhìn, trông như chưa cập nhật gì dù
  // state đã có tin mới rồi, phải tự cuộn tay mới thấy.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  // Chèn mốc ngày trước tin nhắn đầu tiên của mỗi ngày — chỉ tính lại khi
  // danh sách tin nhắn thật sự đổi, không phải mỗi lần component render.
  const withSeparators = useMemo(() => {
    let lastDay = "";
    return messages.map((m) => {
      const isNewDay = dayKey(m.createdAt) !== lastDay;
      lastDay = dayKey(m.createdAt);
      return { message: m, showSeparator: isNewDay };
    });
  }, [messages]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    await onSend(body);
    setDraft("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit(event);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="al-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto bg-canvas p-4">
        {withSeparators.map(({ message: m, showSeparator }, i) => {
          const mine = m.senderRole === viewerRole;
          return (
            <div key={i}>
              {showSeparator && (
                <div className="my-3 flex justify-center">
                  <span className="al-tabular rounded-full bg-line-2 px-3 py-1 text-[11px] font-medium text-slate-mute">
                    {fmtDaySeparator(m.createdAt)}
                  </span>
                </div>
              )}
              <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[75%] rounded-[16px] px-3.5 py-2.5",
                    mine ? "rounded-tr-[4px] bg-brand text-white" : "rounded-tl-[4px] border border-line bg-surface text-ink",
                  )}
                >
                  <p className={cn("text-[11px] font-semibold", mine ? "text-white/70" : "text-slate-mute")}>
                    {m.senderName}
                  </p>
                  <p className="mt-0.5 whitespace-pre-wrap text-[13.5px] leading-relaxed">{m.body}</p>
                  <p className={cn("al-tabular mt-1 text-right text-[10.5px]", mine ? "text-white/60" : "text-slate-mute")}>
                    {fmtTime(m.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {disabled ? (
        <p className="border-t border-line-2 p-3.5 text-center text-[12.5px] text-slate-mute">
          Yêu cầu này đã đóng, không thể nhắn thêm.
        </p>
      ) : (
        <form onSubmit={submit} className="flex items-end gap-2 border-t border-line-2 p-3">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className="al-scroll max-h-32 flex-1 resize-none rounded-[11px] border border-line bg-surface p-2.5 text-sm text-ink outline-none transition-all placeholder:text-slate-mute focus-visible:border-brand-2 focus-visible:ring-4 focus-visible:ring-brand-2/12"
          />
          <Button type="submit" size="icon" variant="brand" disabled={sending || !draft.trim()} aria-label="Gửi tin nhắn">
            {sending ? <Spinner size={16} className="text-white" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </form>
      )}
    </div>
  );
}
