const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class SupportMessage extends Model {
  toJSON() {
    const values = { ...this.get() };
    delete values.id;
    delete values.supportRequestId;
    return values;
  }
}

SupportMessage.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    supportRequestId: { type: DataTypes.UUID, allowNull: false },
    senderId: { type: DataTypes.UUID, allowNull: false },
    senderRole: { type: DataTypes.ENUM("customer", "admin"), allowNull: false },
    senderName: { type: DataTypes.STRING, allowNull: false },
    body: { type: DataTypes.STRING(2000), allowNull: false },
  },
  {
    sequelize,
    modelName: "SupportMessage",
    tableName: "support_messages",
    updatedAt: false,
    indexes: [{ fields: ["supportRequestId"] }],
  },
);

module.exports = SupportMessage;
