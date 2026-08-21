const { Router } = require("express");
const controller = require("./user.controller");
const requireAuth = require("../../shared/middlewares/require-auth");
const validate = require("../../shared/middlewares/validate");
const { updateProfileSchema } = require("./user.validation");

const router = Router();
router.use(requireAuth());

router.get("/me", controller.me);
router.put("/me", validate({ body: updateProfileSchema }), controller.updateMe);

module.exports = router;
