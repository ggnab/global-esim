const service = require("../services/support-request.service");

const create = async (req, res, next) => {
  try {
    const request = await service.createRequest(req.user, req.body);
    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
};

const mine = async (req, res, next) => {
  try {
    res.json(await service.listMine(req.user.id));
  } catch (error) {
    next(error);
  }
};

const getMine = async (req, res, next) => {
  try {
    res.json(await service.getMine(req.user, req.params.requestId));
  } catch (error) {
    next(error);
  }
};

const addMyMessage = async (req, res, next) => {
  try {
    res.json(await service.addCustomerMessage(req.user, req.params.requestId, req.body.message));
  } catch (error) {
    next(error);
  }
};

const adminList = async (req, res, next) => {
  try {
    res.json(await service.adminList(req.query));
  } catch (error) {
    next(error);
  }
};

const adminGet = async (req, res, next) => {
  try {
    res.json(await service.adminGet(req.params.requestId));
  } catch (error) {
    next(error);
  }
};

const adminAddMessage = async (req, res, next) => {
  try {
    res.json(await service.addAdminMessage(req.user, req.params.requestId, req.body.message));
  } catch (error) {
    next(error);
  }
};

const adminSetStatus = async (req, res, next) => {
  try {
    res.json(await service.setStatus(req.params.requestId, req.body.status));
  } catch (error) {
    next(error);
  }
};

const getWidget = async (req, res, next) => {
  try {
    res.json(await service.getWidgetThread(req.user));
  } catch (error) {
    next(error);
  }
};

const sendWidgetMessage = async (req, res, next) => {
  try {
    res.json(await service.sendWidgetMessage(req.user, req.body.message));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  mine,
  getMine,
  addMyMessage,
  adminList,
  adminGet,
  adminAddMessage,
  adminSetStatus,
  getWidget,
  sendWidgetMessage,
};
