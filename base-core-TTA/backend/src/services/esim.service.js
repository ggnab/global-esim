const PurchasedEsim = require("../models/purchased-esim.model");
const { AppError } = require("../lib/app-error");

const listMine = async (userId) => {
  const esims = await PurchasedEsim.find({ userId }).sort({ createdAt: -1 });
  return esims.map((e) => e.toJSON());
};

const activate = async (userId, esimId) => {
  const esim = await PurchasedEsim.findOne({ _id: esimId, userId });
  if (!esim) throw new AppError("eSIM not found", 404, "NOT_FOUND");
  if (esim.status !== "pending") throw new AppError("eSIM is not pending activation", 409, "INVALID_STATUS");
  esim.status = "active";
  esim.activationDate = new Date();
  await esim.save();
  return esim.toJSON();
};

module.exports = { listMine, activate };
