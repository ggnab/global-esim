const { Router } = require("express");
const controller = require("./support-request.controller");
const requireAuth = require("../../shared/middlewares/require-auth");
const requireRole = require("../../shared/middlewares/require-role");
const validate = require("../../shared/middlewares/validate");
const {
  createSupportRequestSchema,
  addMessageSchema,
  setStatusSchema,
  requestIdParamsSchema,
  adminListQuerySchema,
} = require("./support-request.validation");

const router = Router();
router.use(requireAuth());

router.post("/", validate({ body: createSupportRequestSchema }), controller.create);
router.get("/mine", controller.mine);
router.get("/mine/:requestId", validate({ params: requestIdParamsSchema }), controller.getMine);
router.post(
  "/mine/:requestId/messages",
  validate({ params: requestIdParamsSchema, body: addMessageSchema }),
  controller.addMyMessage,
);

// Khung chat nổi ở mọi trang — hỏi đáp chung, không chọn đơn hàng.
router.get("/widget", controller.getWidget);
router.post("/widget/messages", validate({ body: addMessageSchema }), controller.sendWidgetMessage);

router.get(
  "/admin",
  requireRole("admin", "super_admin"),
  validate({ query: adminListQuerySchema }),
  controller.adminList,
);
router.get(
  "/admin/:requestId",
  requireRole("admin", "super_admin"),
  validate({ params: requestIdParamsSchema }),
  controller.adminGet,
);
router.post(
  "/admin/:requestId/messages",
  requireRole("admin", "super_admin"),
  validate({ params: requestIdParamsSchema, body: addMessageSchema }),
  controller.adminAddMessage,
);
router.patch(
  "/admin/:requestId/status",
  requireRole("admin", "super_admin"),
  validate({ params: requestIdParamsSchema, body: setStatusSchema }),
  controller.adminSetStatus,
);

module.exports = router;
