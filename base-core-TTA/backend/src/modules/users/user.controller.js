const userService = require("./user.service");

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
};
