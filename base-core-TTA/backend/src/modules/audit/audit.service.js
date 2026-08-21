const AuditLog = require("./audit-log.model");
const { paginate } = require("../../shared/lib/paginate");

// Mọi controller gọi record() SAU KHI thao tác chính (tạo đơn, đổi trạng
// thái...) đã thành công — nếu ghi audit lỗi mà để throw ra ngoài, request
// sẽ trả 500 dù dữ liệu chính đã commit xong, gây hiểu lầm "thao tác thất
// bại". Vì vậy chỉ log cảnh báo rồi bỏ qua, không bao giờ làm hỏng response
// chính vì audit log — cùng triết lý với shared/lib/cache.js.
const record = async ({ actor, action, resource, resourceId, metadata }) => {
  try {
    await AuditLog.create({
      actorId: actor?.id,
      actorName: actor?.name,
      action,
      resource,
      resourceId,
      metadata,
    });
  } catch (err) {
    console.error(`[audit] record "${action}" failed:`, err.message);
  }
};

const list = async ({ page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const { rows, count } = await AuditLog.findAndCountAll({ order: [["createdAt", "DESC"]], offset, limit });
  return paginate({ rows, count, page, limit });
};

module.exports = { record, list };
