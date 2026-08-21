const User = require("../auth/user.model");
const { AppError } = require("../../shared/lib/app-error");

const getById = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError("Account not found", 404, "NOT_FOUND");
  return user;
};

const updateProfile = async (userId, patch) => {
  const user = await getById(userId);
  Object.assign(user, patch);
  await user.save();
  return user.toJSON();
};

module.exports = { getById, updateProfile };
