import { io, type Socket } from "socket.io-client";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

let socket: Socket | null = null;

/**
 * Một kết nối Socket.IO dùng chung cho cả tab — khung chat nổi, trang chi
 * tiết khách hàng, trang chi tiết admin đều gọi hàm này, cùng share một
 * connection thay vì mỗi nơi tự mở một socket riêng. Không dùng ở chế độ
 * DEMO_MODE (không có backend thật để kết nối tới).
 */
export function getSupportSocket(accessToken: string): Socket | null {
  if (DEMO_MODE) return null;
  if (socket && socket.connected && socket.auth && (socket.auth as { token?: string }).token === accessToken) {
    return socket;
  }
  socket?.disconnect();
  const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  socket = io(base, { auth: { token: accessToken }, transports: ["websocket", "polling"] });
  return socket;
}

export function disconnectSupportSocket() {
  socket?.disconnect();
  socket = null;
}
