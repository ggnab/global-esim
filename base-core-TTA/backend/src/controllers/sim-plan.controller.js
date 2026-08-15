const simPlanService = require("../services/sim-plan.service");
const auditService = require("../services/audit.service");

const list = async (req, res, next) => {
  try {
    res.json(await simPlanService.list(req.query));
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    res.json(await simPlanService.getById(req.params.planId));
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const plan = await simPlanService.create(req.body, req.user);
    await auditService.record({ actor: req.user, action: "sim-plan.create", resource: "sim-plan", resourceId: plan.id });
    res.status(201).json(plan);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const plan = await simPlanService.update(req.params.planId, req.body);
    await auditService.record({ actor: req.user, action: "sim-plan.update", resource: "sim-plan", resourceId: plan.id });
    res.json(plan);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await simPlanService.remove(req.params.planId);
    await auditService.record({
      actor: req.user,
      action: "sim-plan.delete",
      resource: "sim-plan",
      resourceId: req.params.planId,
    });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

module.exports = { list, getById, create, update, remove };
