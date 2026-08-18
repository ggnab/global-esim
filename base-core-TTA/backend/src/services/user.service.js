const User = require("../models/user.model");
const { AppError } = require("../lib/app-error");

const getById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError("Account not found", 404, "NOT_FOUND");
  return user;
};

const updateProfile = async (userId, patch) => {
  const user = await getById(userId);
  Object.assign(user, patch);
  await user.save();
  return user.toJSON();
};

const addFavorite = async (userId, productId) => {
  const user = await getById(userId);
  if (!user.favoriteProductIds.includes(productId)) user.favoriteProductIds.push(productId);
  await user.save();
  return user.toJSON();
};

const deleteFavorite = async (userId, productId) => {
  const user = await getById(userId);
  user.favoriteProductIds = user.favoriteProductIds.filter((id) => id !== productId);
  await user.save();
  return user.toJSON();
};

const addPaymentMethod = async (userId, method) => {
  const user = await getById(userId);
  if (method.isDefault) user.paymentMethods.forEach((m) => (m.isDefault = false));
  user.paymentMethods.push(method);
  await user.save();
  return user.toJSON();
};

const deletePaymentMethod = async (userId, paymentMethodId) => {
  const user = await getById(userId);
  user.paymentMethods.pull(paymentMethodId);
  await user.save();
  return user.toJSON();
};

module.exports = {
  getById,
  updateProfile,
  addFavorite,
  deleteFavorite,
  addPaymentMethod,
  deletePaymentMethod,
};
