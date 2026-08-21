const { Router } = require("express");
const { dbState } = require("../shared/lib/db");

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "airlink-backend", db: dbState(), timestamp: new Date().toISOString() });
});

router.use("/auth", require("../modules/auth/auth.routes"));
router.use("/users", require("../modules/users/user.routes"));
router.use("/settings", require("../modules/settings/settings.routes"));
router.use("/sim-plans", require("../modules/catalog/sim-plans.routes"));
router.use("/audit", require("../modules/audit/audit.routes"));
router.use("/orders", require("../modules/orders/orders.routes"));
router.use("/esims", require("../modules/esims/esims.routes"));
router.use("/support-requests", require("../modules/support-requests/support-requests.routes"));

module.exports = router;
