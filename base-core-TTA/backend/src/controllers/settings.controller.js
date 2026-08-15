const settingsService = require("../services/settings.service");
const auditService = require("../services/audit.service");

const getPublic = async (_req, res, next) => {
  try {
    res.json(await settingsService.getPublic());
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await settingsService.updateSettings(req.body);
    await auditService.record({ actor: req.user, action: "settings.update", resource: "settings" });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPublic, update };
