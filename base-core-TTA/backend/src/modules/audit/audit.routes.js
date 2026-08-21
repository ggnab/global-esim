const { Router } = require("express");
const auditService = require("./audit.service");
const requireAuth = require("../../shared/middlewares/require-auth");
const requireRole = require("../../shared/middlewares/require-role");

const router = Router();

router.get("/", requireAuth(), requireRole("admin", "super_admin"), async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    res.json(await auditService.list({ page, limit }));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
