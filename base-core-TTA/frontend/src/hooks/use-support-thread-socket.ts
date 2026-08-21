"use client";

import { useEffect, useRef } from "react";
import { tokenStore } from "@/apis/index";
import { getSupportSocket } from "@/lib/realtime";
import type { SupportRequest } from "@/types/support";

/**
 * Vào phòng chat realtime của một yêu cầu hỗ trợ qua WebSocket — có tin nhắn
 * mới hoặc đổi trạng thái từ phía bên kia thì `onUpdate` được gọi ngay, khỏi
 * cần tải lại trang. Dùng chung cho cả 3 nơi hiện `SupportChat`: khung chat
 * nổi, trang chi tiết khách hàng, trang chi tiết admin.
 *
 * `requestId` đổi (kể cả từ `null`/`undefined` sang có giá trị, như lúc khung
 * chat nổi vừa tạo luồng đầu tiên) sẽ tự rời phòng cũ, vào phòng mới.
 */
export function useSupportThreadSocket(requestId: string | null | undefined, onUpdate: (thread: SupportRequest) => void) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!requestId) return;
    const token = tokenStore.getAccessToken();
    if (!token) return;

    const socket = getSupportSocket(token);
    if (!socket) return;

    socket.emit("support:join", requestId);
    const handler = (thread: SupportRequest) => {
      if (thread.id === requestId) onUpdateRef.current(thread);
    };
    socket.on("support:update", handler);

    return () => {
      socket.emit("support:leave", requestId);
      socket.off("support:update", handler);
    };
  }, [requestId]);
}
