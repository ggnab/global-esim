const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class SimPlan extends Model {
  toJSON() {
    return { ...this.get() };
  }
}

SimPlan.init(
  {
    // Slug chọn tay bởi admin (vd "esim-nhat-ban-5g"), không tự sinh.
    id: { type: DataTypes.STRING(191), primaryKey: true },
    country: { type: DataTypes.STRING, allowNull: false },
    countryCode: DataTypes.STRING,
    flag: { type: DataTypes.STRING, defaultValue: "🌐" },
    region: { type: DataTypes.ENUM("ASIA", "EUROPE", "AMERICAS", "GLOBAL"), allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    dataAmount: DataTypes.STRING,
    dataAmountGb: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    validityDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    networkSpeed: DataTypes.STRING,
    carriers: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    priceVnd: { type: DataTypes.INTEGER, allowNull: false },
    originalPriceVnd: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    features: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    coverageDetails: DataTypes.TEXT,
    isBestSeller: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    rating: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    reviewsCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    createdById: { type: DataTypes.STRING, allowNull: false },
    createdByName: { type: DataTypes.STRING, allowNull: false },
  },
  { sequelize, modelName: "SimPlan", tableName: "sim_plans" },
);

module.exports = SimPlan;
