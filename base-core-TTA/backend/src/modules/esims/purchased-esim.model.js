const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class PurchasedEsim extends Model {
  toJSON() {
    return { ...this.get() };
  }
}

PurchasedEsim.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    orderId: { type: DataTypes.UUID, allowNull: false },
    simPlanId: { type: DataTypes.STRING, allowNull: false },
    planTitle: { type: DataTypes.STRING, allowNull: false },
    country: DataTypes.STRING,
    flag: DataTypes.STRING,
    iccid: { type: DataTypes.STRING, allowNull: false },
    smdpAddress: { type: DataTypes.STRING, allowNull: false },
    activationCode: { type: DataTypes.STRING, allowNull: false },
    qrCodeData: { type: DataTypes.TEXT("long"), allowNull: false }, // data:image/png;base64,...
    status: { type: DataTypes.ENUM("pending", "active", "expired"), defaultValue: "pending" },
    purchaseDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    activationDate: DataTypes.DATE,
    expiryDate: { type: DataTypes.DATE, allowNull: false },
    dataTotalGb: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    dataUsedGb: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
    totalDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    carrier: DataTypes.STRING,
  },
  {
    sequelize,
    modelName: "PurchasedEsim",
    tableName: "purchased_esims",
    indexes: [{ fields: ["userId"] }, { fields: ["orderId"] }],
  },
);

module.exports = PurchasedEsim;
