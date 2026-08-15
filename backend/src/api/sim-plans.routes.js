const { Router } = require("express");
const controller = require("../controllers/sim-plan.controller");
const requireAuth = require("../middlewares/require-auth");
const requireRole = require("../middlewares/require-role");
const validate = require("../middlewares/validate");
const {
  createSimPlanSchema,
  updateSimPlanSchema,
  listQuerySchema,
  planIdParamsSchema,
} = require("../validations/sim-plan.validation");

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
