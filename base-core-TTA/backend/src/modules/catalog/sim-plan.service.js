const { Op } = require("sequelize");
const SimPlan = require("./sim-plan.model");
const { AppError } = require("../../shared/lib/app-error");
const cache = require("../../shared/lib/cache");

// Danh mục gói cước: khách đọc rất nhiều (mọi lượt vào trang chủ/trang sản
// phẩm), admin sửa rất ít — cache 5 phút là đủ mới mà vẫn giảm hẳn tải MySQL.
// Key theo đúng bộ lọc đang gọi (region + search) vì đó là toàn bộ đầu vào
// quyết định kết quả trả về.
const LIST_TTL_SECONDS = 300;
const DETAIL_TTL_SECONDS = 300;
const LIST_PREFIX = "sim-plans:list:";
const detailKey = (id) => `sim-plans:detail:${id}`;

const list = async ({ region, search } = {}) => {
  const cacheKey = `${LIST_PREFIX}${region || ""}:${search || ""}`;
  const cached = await cache.getJSON(cacheKey);
  if (cached) return cached;

  const where = {};
  if (region) where.region = region;
  if (search) {
    where[Op.or] = [{ title: { [Op.like]: `%${search}%` } }, { country: { [Op.like]: `%${search}%` } }];
  }
  const items = await SimPlan.findAll({ where, order: [["createdAt", "DESC"]] });
  const result = items.map((item) => item.toJSON());

  await cache.setJSON(cacheKey, result, LIST_TTL_SECONDS);
  return result;
};

const getById = async (id) => {
  const cacheKey = detailKey(id);
  const cached = await cache.getJSON(cacheKey);
  if (cached) return cached;

  const plan = await SimPlan.findByPk(id);
  if (!plan) throw new AppError("SIM plan not found", 404, "NOT_FOUND");
  const result = plan.toJSON();

  await cache.setJSON(cacheKey, result, DETAIL_TTL_SECONDS);
  return result;
};

// Gọi sau bất kỳ thay đổi nào (tạo/sửa/xoá) — xoá sạch mọi biến thể list đã
// cache (không biết trước hết tổ hợp region/search nào từng được cache nên
// xoá theo prefix) cộng cache chi tiết của đúng gói đó, tránh trả dữ liệu cũ.
const invalidate = (id) => Promise.all([cache.delByPrefix(LIST_PREFIX), cache.del(detailKey(id))]);

const create = async (data, creator) => {
  const existing = await SimPlan.findByPk(data.id);
  if (existing) throw new AppError("A SIM plan with this id already exists", 409, "ID_TAKEN");

  const plan = await SimPlan.create({
    ...data,
    createdById: creator.id,
    createdByName: creator.name,
  });
  await invalidate(plan.id);
  return plan.toJSON();
};

const update = async (id, patch) => {
  const plan = await SimPlan.findByPk(id);
  if (!plan) throw new AppError("SIM plan not found", 404, "NOT_FOUND");
  Object.assign(plan, patch);
  await plan.save();
  await invalidate(id);
  return plan.toJSON();
};

const remove = async (id) => {
  const count = await SimPlan.destroy({ where: { id } });
  if (!count) throw new AppError("SIM plan not found", 404, "NOT_FOUND");
  await invalidate(id);
};

module.exports = { list, getById, create, update, remove };
