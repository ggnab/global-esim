"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/** Chưa có Zalo OA / Messenger page thật để trỏ tới nên hai nút chỉ hiện ra,
 *  không điều hướng đi đâu — giống các mục footer chưa có đích trước đây. */
const CHANNELS = [
  { key: "zalo", label: "Chat qua Zalo", monogram: "Z", bg: "#0068ff" },
  { key: "messenger", label: "Chat qua Messenger", monogram: "M", bg: "linear-gradient(135deg,#00b2ff,#a033ff 55%,#ff5678)" },
];

/**
 * Nút liên hệ nổi ở góc dưới bên phải trang chủ — thay chỗ nút giỏ hàng cũ
 * (giỏ hàng đã chuyển lên navbar cạnh phần người dùng).
 *
 * Di chuột vào mới hiện Zalo/Messenger, tách chậm lên phía trên theo từng
 * nút — nút gần (Messenger) lên trước, nút xa (Zalo) lên sau một nhịp, cho
 * cảm giác trồi lên lần lượt chứ không bật cùng lúc. `onClick` toggle thêm
 * để chạm được trên di động, nơi không có sự kiện hover.
 */
export function ContactFab() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-40 sm:bottom-7 sm:right-7"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="absolute bottom-full right-0 mb-3 flex flex-col items-end gap-3">
        {CHANNELS.map((channel, index) => (
          <button
            key={channel.key}
            type="button"
            aria-label={channel.label}
            aria-hidden={!open}
            tabIndex={open ? 0 : -1}
            title={channel.label}
            style={{
              background: channel.bg,
              transitionDelay: open ? `${(CHANNELS.length - 1 - index) * 90}ms` : "0ms",
            }}
            className={cn(
              "grid h-12 w-12 place-items-center rounded-full text-[15px] font-bold text-white shadow-e2 transition-all duration-500 [transition-timing-function:var(--al-ease-out)]",
              open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-90 opacity-0",
            )}
          >
            {channel.monogram}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Liên hệ qua Zalo hoặc Messenger"
        aria-expanded={open}
        className="relative grid h-[54px] w-[54px] place-items-center rounded-full bg-[linear-gradient(120deg,var(--color-brand),var(--color-brand-2)_60%,var(--color-aqua))] text-white shadow-brand transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand active:scale-95"
      >
        <span aria-hidden="true" className="al-fab-pulse" />
        <MessageCircle className="h-[21px] w-[21px]" aria-hidden="true" />
      </button>
    </div>
  );
}
