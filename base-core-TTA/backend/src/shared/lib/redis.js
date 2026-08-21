const Redis = require("ioredis");
const { REDIS_HOST, REDIS_PORT, REDIS_PASSWORD } = require("./env");

// lazyConnect: kết nối thật khi lệnh đầu tiên chạy, không chặn lúc require().
// Không throw khi Redis chưa sẵn sàng — cache chỉ là tối ưu, không phải yêu
// cầu bắt buộc để app chạy được (xem shared/lib/cache.js: mọi lỗi Redis đều
// bị nuốt, tự rơi về đọc thẳng MySQL).
const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  password: REDIS_PASSWORD,
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  retryStrategy: (attempt) => Math.min(attempt * 200, 2000),
});

redis.on("error", (err) => {
  console.error("[redis] connection error:", err.message);
});

module.exports = redis;
