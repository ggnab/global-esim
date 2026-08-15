const Settings = require("../models/settings.model");

const getOrCreate = async () => {
  let settings = await Settings.findOne({ singleton: "default" });
  if (!settings) settings = await Settings.create({ singleton: "default" });
  return settings;
};

const getPublic = async () => (await getOrCreate()).toJSON();

const updateSettings = async (patch) => {
  const settings = await getOrCreate();
  Object.assign(settings, patch);
  await settings.save();
  return settings.toJSON();
};

module.exports = { getPublic, updateSettings };
