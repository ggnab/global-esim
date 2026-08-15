const orderService = require("../services/order.service");
const auditService = require("../services/audit.service");

const create = async (req, res, next) => {
  try {
    const order = await orderService.createOrder(req.user.id, req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const mine = async (req, res, next) => {
  try {
    res.json(await orderService.listMyOrders(req.user.id));
  } catch (error) {
    next(error);
  }
};

const adminList = async (req, res, next) => {
  try {
    res.json(await orderService.adminListOrders(req.query));
  } catch (error) {
    next(error);
  }
};

const adminSummary = async (_req, res, next) => {
  try {
    res.json(await orderService.countByStatus());
  } catch (error) {
    next(error);
  }
};

const confirmPayment = async (req, res, next) => {
  try {
    const order = await orderService.confirmPayment(req.params.orderId);
    await auditService.record({
      actor: req.user,
      action: "order.confirm-payment",
      resource: "order",
      resourceId: req.params.orderId,
    });
    res.json(order);
  } catch (error) {
    next(error);
  }
};

const cancel = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(req.params.orderId);
    await auditService.record({ actor: req.user, action: "order.cancel", resource: "order", resourceId: req.params.orderId });
    res.json(order);
  } catch (error) {
    next(error);
  }
};

module.exports = { create, mine, adminList, adminSummary, confirmPayment, cancel };
