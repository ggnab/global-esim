const { Router } = require("express");
const controller = require("../controllers/user.controller");
const requireAuth = require("../middlewares/require-auth");
const validate = require("../middlewares/validate");
const {
  updateProfileSchema,
  addressSchema,
  addressUpdateSchema,
  favoriteSchema,
  paymentMethodSchema,
  addressIdParamsSchema,
  paymentMethodIdParamsSchema,
  productIdParamsSchema,
} = require("../validations/user.validation");

const router = Router();
router.use(requireAuth());

router.get("/me", controller.me);
router.put("/me", validate({ body: updateProfileSchema }), controller.updateMe);

router.post("/me/addresses", validate({ body: addressSchema }), controller.addAddress);
router.put(
  "/me/addresses/:addressId",
  validate({ params: addressIdParamsSchema, body: addressUpdateSchema }),
  controller.updateAddress,
);
router.delete("/me/addresses/:addressId", validate({ params: addressIdParamsSchema }), controller.deleteAddress);

router.post("/me/favorites", validate({ body: favoriteSchema }), controller.addFavorite);
router.delete("/me/favorites/:productId", validate({ params: productIdParamsSchema }), controller.deleteFavorite);

router.post("/me/payment-methods", validate({ body: paymentMethodSchema }), controller.addPaymentMethod);
router.delete(
  "/me/payment-methods/:paymentMethodId",
  validate({ params: paymentMethodIdParamsSchema }),
  controller.deletePaymentMethod,
);

module.exports = router;
