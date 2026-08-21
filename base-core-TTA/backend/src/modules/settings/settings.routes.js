const { Router } = require("express");
const controller = require("./settings.controller");
const requireAuth = require("../../shared/middlewares/require-auth");
const requireRole = require("../../shared/middlewares/require-role");
const validate = require("../../shared/middlewares/validate");
const { updateSettingsSchema } = require("./settings.validation");

const router = Router();

router.get("/public", controller.getPublic);
router.put(
  "/admin",
  requireAuth(),
  requireRole("admin", "super_admin"),
  validate({ body: updateSettingsSchema }),
  controller.update,
);

module.exports = router;
