const { Op } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");
const Order = require("./order.model");
const OrderItem = require("./order-item.model");
const PurchasedEsim = require("../esims/purchased-esim.model");
const SimPlan = require("../catalog/sim-plan.model");
const { AppError } = require("../../shared/lib/app-error");
const { paginate } = require("../../shared/lib/paginate");
const { issueEsim } = require("../esims/esim-fulfillment");
const { resolveVirtualPlan } = require("../catalog/eu-virtual-plans");

const WITH_ITEMS = { include: [{ model: OrderItem, as: "items" }] };

async function createOrder(userId, { items, paymentMethod }) {
  const plans = await SimPlan.findAll({ where: { id: { [Op.in]: items.map((i) => i.simPlanId) } } });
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

  const orderId = await sequelize.transaction(async (t) => {
    const order = await Order.create({ userId, totalVnd, paymentMethod }, { transaction: t });
    await OrderItem.bulkCreate(
      orderItems.map((item) => ({ ...item, orderId: order.id })),
      { transaction: t },
    );
    return order.id;
  });

  const order = await Order.findByPk(orderId, WITH_ITEMS);
  return order.toJSON();
}

async function listMyOrders(userId) {
  const orders = await Order.findAll({ where: { userId }, order: [["createdAt", "DESC"]], ...WITH_ITEMS });
  return orders.map((o) => o.toJSON());
}

async function adminListOrders({ page = 1, limit = 20, status } = {}) {
  const where = {};
  if (status) where.status = status;
  const offset = (page - 1) * limit;
  const { rows, count } = await Order.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    offset,
    limit,
    ...WITH_ITEMS,
  });
  return paginate({ rows, count, page, limit });
}

// Nội bộ module — dùng bởi confirmPayment/cancelOrder bên dưới, không có
// route nào cần lấy 1 đơn theo id trực tiếp nên không export ra ngoài.
async function getById(orderId) {
  const order = await Order.findByPk(orderId, WITH_ITEMS);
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
  await PurchasedEsim.bulkCreate(esimDocs);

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
  const rows = await Order.findAll({
    attributes: ["status", [sequelize.fn("COUNT", sequelize.col("id")), "count"]],
    group: ["status"],
    raw: true,
  });
  return Object.fromEntries(rows.map((r) => [r.status, Number(r.count)]));
}

module.exports = { createOrder, listMyOrders, adminListOrders, confirmPayment, cancelOrder, countByStatus };
