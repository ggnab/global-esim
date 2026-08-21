const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class Settings extends Model {
  toJSON() {
    const values = { ...this.get() };
    delete values.id;
    return values;
  }
}

Settings.init(
  {
    // Bảng chỉ có đúng một dòng cấu hình toàn site — cố định id=1, luôn
    // đọc/ghi đúng dòng đó (xem settings.service.js#getOrCreate).
    id: { type: DataTypes.INTEGER, primaryKey: true, defaultValue: 1 },
    siteName: { type: DataTypes.STRING, defaultValue: "AirLink eSIM" },
    logoUrl: DataTypes.STRING,
    faviconUrl: DataTypes.STRING,
    locales: { type: DataTypes.JSON, defaultValue: ["vi", "en"] },
    defaultLocale: { type: DataTypes.STRING, defaultValue: "vi" },
    seo: { type: DataTypes.JSON, defaultValue: {} },
    contact: { type: DataTypes.JSON, defaultValue: {} },
    socialLinks: { type: DataTypes.JSON, defaultValue: {} },
    features: { type: DataTypes.JSON, defaultValue: {} },
  },
  { sequelize, modelName: "Settings", tableName: "settings" },
);

module.exports = Settings;
