"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { Button, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SupportMessage, SupportMessageSenderRole } from "@/types/support";

const fmtDate = (iso: string) => new Date(iso).toLocaleString("vi-VN");

/**
 * Box chat dùng chung cho trang khách (`/account/support/[id]`) và trang
 * admin (`/admin/support-requests/[id]`) — chỉ khác `viewerRole` để quyết
 * định tin nhắn của ai canh phải/trái, còn lại cùng một giao diện lưu lịch sử
 * trò chuyện của một yêu cầu hỗ trợ.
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
      <div className="al-scroll min-h-0 flex-1 space-y-3 overflow-y-auto bg-canvas p-4">
        {messages.map((m, i) => {
          const mine = m.senderRole === viewerRole;
          return (
            <div key={i} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-[14px] px-3.5 py-2.5",
                  mine ? "bg-brand text-white" : "border border-line bg-surface text-ink",
                )}
              >
                <p className={cn("text-[11px] font-semibold", mine ? "text-white/70" : "text-slate-mute")}>
                  {m.senderName}
                </p>
                <p className="mt-0.5 whitespace-pre-wrap text-[13.5px] leading-relaxed">{m.body}</p>
                <p className={cn("mt-1 text-[10.5px]", mine ? "text-white/60" : "text-slate-mute")}>
                  {fmtDate(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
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
