const { Router } = require("express");
const controller = require("./sim-plan.controller");
const requireAuth = require("../../shared/middlewares/require-auth");
const requireRole = require("../../shared/middlewares/require-role");
const validate = require("../../shared/middlewares/validate");
const {
  createSimPlanSchema,
  updateSimPlanSchema,
  listQuerySchema,
  planIdParamsSchema,
} = require("./sim-plan.validation");

const router = Router();

router.get("/", validate({ query: listQuerySchema }), controller.list);
router.get("/:planId", validate({ params: planIdParamsSchema }), controller.getById);

router.post(
  "/",
  requireAuth(),
  requireRole("admin", "super_admin"),
  validate({ body: createSimPlanSchema }),
  controller.create,
);
router.put(
  "/:planId",
  requireAuth(),
  requireRole("admin", "super_admin"),
  validate({ params: planIdParamsSchema, body: updateSimPlanSchema }),
  controller.update,
);
router.delete(
  "/:planId",
  requireAuth(),
  requireRole("admin", "super_admin"),
  validate({ params: planIdParamsSchema }),
  controller.remove,
);

module.exports = router;
