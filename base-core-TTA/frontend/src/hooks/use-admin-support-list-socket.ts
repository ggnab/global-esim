"use client";

import { useEffect, useRef } from "react";
import { tokenStore } from "@/apis/index";
import { getSupportSocket } from "@/lib/realtime";
import type { SupportRequest } from "@/types/support";

/**
 * Trang danh sách admin ("Yêu cầu hỗ trợ" / "Tin nhắn") không biết trước
 * requestId nào sẽ có hoạt động mới nên không join theo phòng riêng như
 * `useSupportThreadSocket` — thay vào đó nghe sự kiện `support:admin-update`
 * (mọi admin online đều nhận, xem support-request.socket.js), tự lọc theo
 * đúng scope trang đang xem (order-linked hay hỏi đáp chung) rồi gọi
 * `onUpdate` để trang tải lại đúng trang/bộ lọc đang xem.
 */
export function useAdminSupportListSocket(scope: "order" | "general", onUpdate: () => void) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    const token = tokenStore.getAccessToken();
    if (!token) return;

    const socket = getSupportSocket(token);
    if (!socket) return;

    const handler = (thread: SupportRequest) => {
      const isOrderScoped = Boolean(thread.orderId);
      if ((scope === "order") === isOrderScoped) onUpdateRef.current();
    };
    socket.on("support:admin-update", handler);

    return () => {
      socket.off("support:admin-update", handler);
    };
  }, [scope]);
}
