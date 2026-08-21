const { Op } = require("sequelize");
const SupportRequest = require("./support-request.model");
const SupportMessage = require("./support-message.model");
const Order = require("../orders/order.model");
const { AppError } = require("../../shared/lib/app-error");
const { paginate } = require("../../shared/lib/paginate");
const { emitSupportUpdate } = require("./support-request.socket");

const MESSAGES_INCLUDE = { include: [{ model: SupportMessage, as: "messages" }] };
// Sắp tin nhắn CON theo cũ→mới trong 1 luồng — phải gộp CHUNG một mảng
// `order` với tiêu chí sắp xếp của hàng CHA (updatedAt DESC ở mỗi nơi gọi),
// không phải object riêng rồi spread sau: spread sau sẽ GHI ĐÈ mất `order`
// đã set trước đó (đây chính là lỗi khiến danh sách admin/khách không bao
// giờ đẩy luồng vừa có tin mới lên đầu, dù update Database đã đúng).
const MESSAGES_ORDER = [{ model: SupportMessage, as: "messages" }, "createdAt", "ASC"];

async function getDoc(requestId) {
  const request = await SupportRequest.findByPk(requestId, { ...MESSAGES_INCLUDE, order: [MESSAGES_ORDER] });
  if (!request) throw new AppError("Support request not found", 404, "NOT_FOUND");
  return request;
}

// Nối thêm một tin nhắn con rồi "chạm" updatedAt của yêu cầu — bảng
// support_messages là bảng con riêng (không phải mảng nhúng), nên thêm dòng
// con không tự kéo updatedAt của cha theo.
async function appendMessage(request, senderId, senderRole, senderName, body) {
  await SupportMessage.create({ supportRequestId: request.id, senderId, senderRole, senderName, body });
  // Không set tay updatedAt được — Sequelize coi đây là field tự quản lý,
  // gán giá trị qua .save()/.update() đều bị bỏ qua âm thầm. Phải ép đánh
  // dấu "đã đổi" qua changed() thì Sequelize mới tự bơm updatedAt = now()
  // vào câu UPDATE thật sự, request cũ mới nhảy lên đầu danh sách được.
  request.changed("updatedAt", true);
  await request.save();
  const updated = await getDoc(request.id);
  emitSupportUpdate(request.id, updated.toJSON());
  return updated;
}

// Mở một luồng mới (yêu cầu gắn đơn hàng, hoặc hỏi đáp chung từ khung chat
// nổi khi orderId là null) kèm tin nhắn đầu tiên — dùng chung cho cả
// createRequest() và nhánh "chưa có luồng nào" của sendWidgetMessage().
async function createThread(user, orderId, message) {
  const request = await SupportRequest.create({ userId: user.id, orderId: orderId ?? null, status: "open" });
  await SupportMessage.create({
    supportRequestId: request.id,
    senderId: user.id,
    senderRole: "customer",
    senderName: user.name,
    body: message,
  });
  const thread = (await getDoc(request.id)).toJSON();
  emitSupportUpdate(request.id, thread);
  return thread;
}

async function createRequest(user, { orderId, message }) {
  const order = await Order.findByPk(orderId);
  if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
  if (order.userId !== user.id) throw new AppError("You do not have permission for this order", 403, "FORBIDDEN");
  return createThread(user, orderId, message);
}

async function listMine(userId) {
  const requests = await SupportRequest.findAll({
    where: { userId },
    ...MESSAGES_INCLUDE,
    order: [["updatedAt", "DESC"], MESSAGES_ORDER],
  });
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
  const updated = await appendMessage(request, user.id, "customer", user.name, message);
  return updated.toJSON();
}

async function adminList({ page = 1, limit = 20, status, scope } = {}) {
  const where = {};
  if (status) where.status = status;
  if (scope === "order") where.orderId = { [Op.ne]: null };
  if (scope === "general") where.orderId = null;
  const offset = (page - 1) * limit;
  const { rows, count } = await SupportRequest.findAndCountAll({
    where,
    offset,
    limit,
    ...MESSAGES_INCLUDE,
    order: [["updatedAt", "DESC"], MESSAGES_ORDER],
    distinct: true,
  });
  return paginate({ rows, count, page, limit });
}

async function adminGet(requestId) {
  return (await getDoc(requestId)).toJSON();
}

async function addAdminMessage(admin, requestId, message) {
  const request = await getDoc(requestId);
  const updated = await appendMessage(request, admin.id, "admin", admin.name, message);
  return updated.toJSON();
}

async function setStatus(requestId, status) {
  const request = await getDoc(requestId);
  request.status = status;
  await request.save();
  const updated = (await getDoc(requestId)).toJSON();
  emitSupportUpdate(requestId, updated);
  return updated;
}

/**
 * Khung chat nổi (mọi trang) — hỏi đáp chung, không gắn đơn hàng nào. Mỗi
 * khách chỉ có một luồng "đang mở" tại một thời điểm; gửi tiếp thì nối vào
 * luồng đó, admin đánh dấu "đã giải quyết" thì lần gửi sau lại mở luồng mới.
 */
async function getWidgetThread(user) {
  const request = await SupportRequest.findOne({
    where: { userId: user.id, orderId: null },
    ...MESSAGES_INCLUDE,
    order: [["updatedAt", "DESC"], MESSAGES_ORDER],
  });
  return request ? request.toJSON() : null;
}

async function sendWidgetMessage(user, message) {
  const existing = await SupportRequest.findOne({
    where: { userId: user.id, orderId: null, status: "open" },
    order: [["updatedAt", "DESC"]],
  });
  if (existing) {
    const updated = await appendMessage(existing, user.id, "customer", user.name, message);
    return updated.toJSON();
  }
  return createThread(user, null, message);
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
