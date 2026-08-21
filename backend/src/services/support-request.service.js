const SupportRequest = require("../models/support-request.model");
const Order = require("../models/order.model");
const { AppError } = require("../lib/app-error");

async function getDoc(requestId) {
  const request = await SupportRequest.findById(requestId);
  if (!request) throw new AppError("Support request not found", 404, "NOT_FOUND");
  return request;
}

async function createRequest(user, { orderId, message }) {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
  if (order.userId !== user.id) throw new AppError("You do not have permission for this order", 403, "FORBIDDEN");

  const request = await SupportRequest.create({
    userId: user.id,
    orderId,
    status: "open",
    messages: [{ senderId: user.id, senderRole: "customer", senderName: user.name, body: message }],
  });
  return request.toJSON();
}

async function listMine(userId) {
  const requests = await SupportRequest.find({ userId }).sort({ updatedAt: -1 });
  return requests.map((r) => r.toJSON());
}

async function getMine(user, requestId) {
  const request = await getDoc(requestId);
  if (request.userId !== user.id) throw new AppError("You do not have permission for this request", 403, "FORBIDDEN");
  return request.toJSON();
}

async function addCustomerMessage(user, requestId, message) {
  const request = await getDoc(requestId);
  if (request.userId !== user.id) throw new AppError("You do not have permission for this request", 403, "FORBIDDEN");
  request.messages.push({ senderId: user.id, senderRole: "customer", senderName: user.name, body: message });
  await request.save();
  return request.toJSON();
}

async function adminList({ page = 1, limit = 20, status, scope } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (scope === "order") filter.orderId = { $exists: true };
  if (scope === "general") filter.orderId = { $exists: false };
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    SupportRequest.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    SupportRequest.countDocuments(filter),
  ]);
  return {
    items: items.map((r) => r.toJSON()),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

async function adminGet(requestId) {
  return (await getDoc(requestId)).toJSON();
}

async function addAdminMessage(admin, requestId, message) {
  const request = await getDoc(requestId);
  request.messages.push({ senderId: admin.id, senderRole: "admin", senderName: admin.name, body: message });
  await request.save();
  return request.toJSON();
}

async function setStatus(requestId, status) {
  const request = await getDoc(requestId);
  request.status = status;
  await request.save();
  return request.toJSON();
}

/**
 * Khung chat nổi (mọi trang) — hỏi đáp chung, không gắn đơn hàng nào. Mỗi
 * khách chỉ có một luồng "đang mở" tại một thời điểm; gửi tiếp thì nối vào
 * luồng đó, admin đánh dấu "đã giải quyết" thì lần gửi sau lại mở luồng mới.
 */
async function getWidgetThread(user) {
  const request = await SupportRequest.findOne({ userId: user.id, orderId: { $exists: false } }).sort({ updatedAt: -1 });
  return request ? request.toJSON() : null;
}

async function sendWidgetMessage(user, message) {
  const messageDoc = { senderId: user.id, senderRole: "customer", senderName: user.name, body: message };
  const existing = await SupportRequest.findOne({ userId: user.id, orderId: { $exists: false }, status: "open" }).sort({
    updatedAt: -1,
  });
  if (existing) {
    existing.messages.push(messageDoc);
    await existing.save();
    return existing.toJSON();
  }
  const created = await SupportRequest.create({ userId: user.id, status: "open", messages: [messageDoc] });
  return created.toJSON();
}

module.exports = {
  createRequest,
  listMine,
  getMine,
  addCustomerMessage,
  adminList,
  adminGet,
  addAdminMessage,
  setStatus,
  getWidgetThread,
  sendWidgetMessage,
};
