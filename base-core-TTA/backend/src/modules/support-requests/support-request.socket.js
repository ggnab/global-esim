const { getIO } = require("../../shared/lib/realtime");
const SupportRequest = require("./support-request.model");

const room = (requestId) => `support:${requestId}`;
const isAdminRole = (role) => role === "admin" || role === "super_admin";
// Phòng chung cho mọi admin đang mở trang danh sách (Yêu cầu hỗ trợ / Tin
// nhắn) — không biết trước admin đang xem thread nào nên không thể join theo
// từng phòng riêng như bên chat; mọi admin online đều nhận được, phía client
// tự lọc theo scope (order/general) đang xem.
const ADMIN_ROOM = "support:admin";

/**
 * Đăng ký handler join/leave phòng chat realtime của module này vào io dùng
 * chung — gọi một lần lúc khởi động, sau initRealtime() (xem index.js). Mỗi
 * yêu cầu hỗ trợ một phòng riêng; join phải qua đúng kiểm tra quyền sở hữu
 * như service ở REST (khách chỉ join được phòng của chính mình, admin join
 * được mọi phòng) — tránh một khách nghe lén được tin nhắn của khách khác
 * chỉ bằng cách đoán/truyền requestId tuỳ ý.
 */
function registerSupportRequestSocket() {
  const io = getIO();

  io.on("connection", (socket) => {
    // Admin vào phòng chung ngay khi kết nối — không cần join thủ công như
    // phòng theo từng thread, vì trang danh sách không biết trước ID nào.
    if (isAdminRole(socket.userRole)) socket.join(ADMIN_ROOM);

    socket.on("support:join", async (requestId, ack) => {
      try {
        if (typeof requestId !== "string" || !requestId) return;
        if (!isAdminRole(socket.userRole)) {
          const request = await SupportRequest.findByPk(requestId, { attributes: ["userId"] });
          if (!request || request.userId !== socket.userId) return;
        }
        socket.join(room(requestId));
        if (typeof ack === "function") ack({ ok: true });
      } catch {
        if (typeof ack === "function") ack({ ok: false });
      }
    });

    socket.on("support:leave", (requestId) => {
      if (typeof requestId === "string" && requestId) socket.leave(room(requestId));
    });
  });
}

/** Gọi sau mỗi lần thêm tin nhắn/đổi trạng thái — phát toàn bộ thread mới
 *  nhất cho mọi client đang ở trong phòng (kể cả người vừa gửi, để mọi nơi
 *  cùng dùng một đường cập nhật state duy nhất thay vì tự suy luận optimistic
 *  update riêng), CỘNG mọi admin đang online (dù chưa mở đúng thread đó) để
 *  trang danh sách admin cũng cập nhật ngay, không phải bấm vào từng dòng mới
 *  thấy có tin mới. An toàn khi io chưa init (vd chạy test), lúc đó chỉ bỏ qua. */
function emitSupportUpdate(requestId, thread) {
  const io = getIO();
  if (!io) return;
  io.to(room(requestId)).emit("support:update", thread);
  io.to(ADMIN_ROOM).emit("support:admin-update", thread);
}

module.exports = { registerSupportRequestSocket, emitSupportUpdate };
