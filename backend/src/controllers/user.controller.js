const userService = require("../services/user.service");

const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  me: wrap((req) => userService.getById(req.user.id).then((u) => u.toJSON())),
  updateMe: wrap((req) => userService.updateProfile(req.user.id, req.body)),
  addAddress: wrap((req) => userService.addAddress(req.user.id, req.body)),
  updateAddress: wrap((req) => userService.updateAddress(req.user.id, req.params.addressId, req.body)),
  deleteAddress: wrap((req) => userService.deleteAddress(req.user.id, req.params.addressId)),
  addFavorite: wrap((req) => userService.addFavorite(req.user.id, req.body.productId)),
  deleteFavorite: wrap((req) => userService.deleteFavorite(req.user.id, req.params.productId)),
  addPaymentMethod: wrap((req) => userService.addPaymentMethod(req.user.id, req.body)),
  deletePaymentMethod: wrap((req) => userService.deletePaymentMethod(req.user.id, req.params.paymentMethodId)),
};
