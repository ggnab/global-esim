const Order = require("../models/order.model");
const PurchasedEsim = require("../models/purchased-esim.model");
const SimPlan = require("../models/sim-plan.model");
const { AppError } = require("../lib/app-error");
const { issueEsim } = require("../lib/esim-fulfillment");
const { resolveVirtualPlan } = require("../lib/eu-virtual-plans");

async function createOrder(userId, { items, paymentMethod }) {
  const plans = await SimPlan.find({ _id: { $in: items.map((i) => i.simPlanId) } });
  const planById = new Map(plans.map((p) => [p.id, p]));

  const orderItems = items.map(({ simPlanId, quantity }) => {
    // Gói Data hàng ngày/không giới hạn của Châu Âu không có sẵn trong DB —
    // hệ thống lấy API nhà mạng để bán nên dựng đơn thẳng từ tổ hợp khách
    // chọn, coi như gọi API nhà mạng đã thành công (xem eu-virtual-plans.js).
    const plan = planById.get(simPlanId) ?? resolveVirtualPlan(simPlanId);
    if (!plan) throw new AppError(`SIM plan not found: ${simPlanId}`, 404, "NOT_FOUND");
    return {
      simPlanId: plan.id,
      planTitle: plan.title,
      country: plan.country,
      flag: plan.flag,
      priceVnd: plan.priceVnd,
      quantity,
      validityDays: plan.validityDays,
      dataTotalGb: plan.dataAmountGb,
      carriers: plan.carriers,
    };
  });

  const totalVnd = orderItems.reduce((sum, item) => sum + item.priceVnd * item.quantity, 0);

  const order = await Order.create({ userId, items: orderItems, totalVnd, paymentMethod });
  return order.toJSON();
}

async function listMyOrders(userId) {
  const orders = await Order.find({ userId }).sort({ createdAt: -1 });
  return orders.map((o) => o.toJSON());
}

async function adminListOrders({ page = 1, limit = 20, status } = {}) {
  const filter = {};
  if (status) filter.status = status;
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return {
    items: items.map((o) => o.toJSON()),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

async function getById(orderId) {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
  return order;
}

async function confirmPayment(orderId) {
  const order = await getById(orderId);
  if (order.status !== "pending_payment") {
    throw new AppError("Only pending orders can be confirmed", 409, "INVALID_STATUS");
  }

  order.status = "paid";
  order.paidAt = new Date();
  await order.save();

  const esimDocs = [];
  for (const item of order.items) {
    for (let i = 0; i < item.quantity; i += 1) {
      esimDocs.push(await issueEsim({ userId: order.userId, orderId: order.id, item }));
    }
  }
  await PurchasedEsim.insertMany(esimDocs);

  return order.toJSON();
}

async function cancelOrder(orderId) {
  const order = await getById(orderId);
  if (order.status !== "pending_payment") {
    throw new AppError("Only pending orders can be cancelled", 409, "INVALID_STATUS");
  }
  order.status = "cancelled";
  order.cancelledAt = new Date();
  await order.save();
  return order.toJSON();
}

async function countByStatus() {
  const rows = await Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
}

module.exports = { createOrder, listMyOrders, adminListOrders, getById, confirmPayment, cancelOrder, countByStatus };
