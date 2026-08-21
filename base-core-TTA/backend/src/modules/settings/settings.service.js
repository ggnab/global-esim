const Settings = require("./settings.model");
const cache = require("../../shared/lib/cache");

// Cấu hình site đọc ở hầu hết mọi trang công khai, admin đổi rất hiếm khi —
// TTL dài hơn danh mục gói cước vì mức "mới" cần thiết còn thấp hơn nữa.
const PUBLIC_CACHE_KEY = "settings:public";
const PUBLIC_TTL_SECONDS = 600;

const getOrCreate = async () => {
  const [settings] = await Settings.findOrCreate({ where: { id: 1 }, defaults: { id: 1 } });
  return settings;
};

const getPublic = async () => {
  const cached = await cache.getJSON(PUBLIC_CACHE_KEY);
  if (cached) return cached;

  const result = (await getOrCreate()).toJSON();
  await cache.setJSON(PUBLIC_CACHE_KEY, result, PUBLIC_TTL_SECONDS);
  return result;
};

const updateSettings = async (patch) => {
  const settings = await getOrCreate();
  Object.assign(settings, patch);
  await settings.save();
  await cache.del(PUBLIC_CACHE_KEY);
  return settings.toJSON();
};

module.exports = { getPublic, updateSettings };
