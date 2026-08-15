const esimService = require("../services/esim.service");

const mine = async (req, res, next) => {
  try {
    res.json(await esimService.listMine(req.user.id));
  } catch (error) {
    next(error);
  }
};

const activate = async (req, res, next) => {
  try {
    res.json(await esimService.activate(req.user.id, req.params.esimId));
  } catch (error) {
    next(error);
  }
};

module.exports = { mine, activate };
