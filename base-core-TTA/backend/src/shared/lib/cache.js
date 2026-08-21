const redis = require("./redis");

/**
 * Lớp cache mỏng bọc quanh Redis — dùng cho dữ liệu đọc nhiều, đổi ít (danh
 * mục gói cước, cấu hình site công khai...). Mọi lỗi kết nối Redis đều bị
 * nuốt và log cảnh báo thay vì ném ra ngoài: cache là tối ưu tốc độ, KHÔNG
 * phải điều kiện để API chạy được — Redis sập thì service vẫn đọc thẳng
 * MySQL, chỉ chậm hơn chứ không lỗi.
 */
async function getJSON(key) {
  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error(`[cache] get "${key}" failed:`, err.message);
    return null;
  }
}

async function setJSON(key, value, ttlSeconds) {
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (err) {
    console.error(`[cache] set "${key}" failed:`, err.message);
  }
}

async function del(...keys) {
  if (keys.length === 0) return;
  try {
    await redis.del(keys);
  } catch (err) {
    console.error(`[cache] del ${JSON.stringify(keys)} failed:`, err.message);
  }
}

/** Xoá mọi key khớp `prefix*` — dùng SCAN (không chặn Redis như KEYS) để dọn
 *  cache danh sách khi không biết trước hết các biến thể query đã từng được
 *  cache (vd sim-plans:list:EUROPE:, sim-plans:list::tokyo, ...). */
async function delByPrefix(prefix) {
  try {
    const stream = redis.scanStream({ match: `${prefix}*`, count: 100 });
    const keys = [];
    for await (const chunk of stream) keys.push(...chunk);
    if (keys.length > 0) await redis.del(keys);
  } catch (err) {
    console.error(`[cache] delByPrefix "${prefix}" failed:`, err.message);
  }
}

module.exports = { getJSON, setJSON, del, delByPrefix };
