const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const redis = require("../lib/redis");

// Đếm bằng Redis thay vì bộ nhớ trong process — bộ đếm không mất khi
// container restart, và đúng nếu sau này chạy nhiều instance backend cùng
// lúc (in-memory thì mỗi instance đếm riêng, giới hạn thực tế thành N lần
// giới hạn khai báo). RedisStore tự nuốt lỗi kết nối Redis và rơi về không
// giới hạn tạm thời thay vì làm sập request — không nhân đôi lớp "an toàn
// khi Redis chết" đã có ở shared/lib/cache.js.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later.", code: "RATE_LIMITED" },
  store: new RedisStore({
    prefix: "rate-limit:auth:",
    sendCommand: (...args) => redis.call(...args),
  }),
});

module.exports = { authLimiter };
