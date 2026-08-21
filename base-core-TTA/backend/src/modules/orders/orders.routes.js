const { Router } = require("express");
const controller = require("./order.controller");
const requireAuth = require("../../shared/middlewares/require-auth");
const requireRole = require("../../shared/middlewares/require-role");
const validate = require("../../shared/middlewares/validate");
const { createOrderSchema, orderIdParamsSchema, adminOrdersQuerySchema } = require("./order.validation");

const router = Router();
router.use(requireAuth());

router.post("/", validate({ body: createOrderSchema }), controller.create);
router.get("/mine", controller.mine);

router.get("/admin", requireRole("admin", "super_admin"), validate({ query: adminOrdersQuerySchema }), controller.adminList);
router.get("/admin/summary", requireRole("admin", "super_admin"), controller.adminSummary);
router.patch(
  "/admin/:orderId/confirm-payment",
  requireRole("admin", "super_admin"),
  validate({ params: orderIdParamsSchema }),
  controller.confirmPayment,
);
router.patch(
  "/admin/:orderId/cancel",
  requireRole("admin", "super_admin"),
  validate({ params: orderIdParamsSchema }),
  controller.cancel,
);

module.exports = router;
