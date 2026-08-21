const { Router } = require("express");
const controller = require("./esim.controller");
const requireAuth = require("../../shared/middlewares/require-auth");

const router = Router();
router.use(requireAuth());

router.get("/mine", controller.mine);
router.post("/:esimId/activate", controller.activate);

module.exports = router;
