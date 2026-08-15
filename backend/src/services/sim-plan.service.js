const SimPlan = require("../models/sim-plan.model");
const { AppError } = require("../lib/app-error");

const list = async ({ region, search } = {}) => {
  const filter = {};
  if (region) filter.region = region;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { country: regex }];
  }
  const items = await SimPlan.find(filter).sort({ createdAt: -1 });
  return items.map((item) => item.toJSON());
};

const getById = async (id) => {
  const plan = await SimPlan.findById(id);
  if (!plan) throw new AppError("SIM plan not found", 404, "NOT_FOUND");
  return plan.toJSON();
};

const create = async (data, creator) => {
  const existing = await SimPlan.findById(data.id);
  if (existing) throw new AppError("A SIM plan with this id already exists", 409, "ID_TAKEN");

  const plan = await SimPlan.create({
    ...data,
    _id: data.id,
    createdById: creator.id,
    createdByName: creator.name,
  });
  return plan.toJSON();
};

const update = async (id, patch) => {
  const plan = await SimPlan.findById(id);
  if (!plan) throw new AppError("SIM plan not found", 404, "NOT_FOUND");
  Object.assign(plan, patch);
  await plan.save();
  return plan.toJSON();
};

const remove = async (id) => {
  const result = await SimPlan.findByIdAndDelete(id);
  if (!result) throw new AppError("SIM plan not found", 404, "NOT_FOUND");
};

module.exports = { list, getById, create, update, remove };
