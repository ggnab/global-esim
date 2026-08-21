const { Router } = require("express");
const { dbState } = require("../lib/db");

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "airlink-backend", db: dbState(), timestamp: new Date().toISOString() });
});

router.use("/auth", require("./auth.routes"));
router.use("/users", require("./user.routes"));
router.use("/settings", require("./settings.routes"));
router.use("/sim-plans", require("./sim-plans.routes"));
router.use("/audit", require("./audit.routes"));
router.use("/orders", require("./orders.routes"));
router.use("/esims", require("./esims.routes"));
router.use("/support-requests", require("./support-requests.routes"));

module.exports = router;
