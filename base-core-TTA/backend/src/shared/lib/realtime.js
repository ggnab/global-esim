const { Server } = require("socket.io");
const { verifyToken } = require("./jwt");
const { CORS_ORIGIN } = require("./env");
const User = require("../../modules/auth/user.model");

let io = null;

/** Gắn Socket.IO vào cùng HTTP server với Express — gọi một lần lúc khởi
 *  động (xem index.js), sau đó các module tự đăng ký handler riêng của mình
 *  qua getIO() (xem support-request.socket.js làm ví dụ). Xác thực bằng
 *  chính access token JWT đã dùng cho REST API, gửi qua
 *  `socket.handshake.auth.token` — không có cơ chế đăng nhập riêng nào khác
 *  cho realtime. Kiểm tra đủ 3 điều kiện giống hệt requireAuth() ở REST:
 *  token còn hạn, tokenVersion khớp (chưa bị thu hồi), tài khoản còn active —
 *  nếu không thì không cho kết nối, không chỉ chặn ở bước join phòng. */
function initRealtime(httpServer) {
  io = new Server(httpServer, { cors: { origin: CORS_ORIGIN, credentials: true } });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) throw new Error("Missing token");
      const payload = verifyToken(token);
      if (payload.type !== "access") throw new Error("Invalid token type");

      const user = await User.findByPk(payload.sub);
      if (!user || user.tokenVersion !== payload.tokenVersion || user.status !== "active") {
        throw new Error("Session revoked or inactive");
      }

      socket.userId = user.id;
      socket.userRole = user.role;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  return io;
}

function getIO() {
  return io;
}

module.exports = { initRealtime, getIO };
