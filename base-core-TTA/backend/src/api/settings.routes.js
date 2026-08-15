const { Router } = require("express");
const controller = require("../controllers/settings.controller");
const requireAuth = require("../middlewares/require-auth");
const requireRole = require("../middlewares/require-role");
const validate = require("../middlewares/validate");
const { updateSettingsSchema } = require("../validations/settings.validation");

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
