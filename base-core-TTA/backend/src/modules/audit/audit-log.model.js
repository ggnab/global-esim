const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class AuditLog extends Model {
  toJSON() {
    return { ...this.get() };
  }
}

AuditLog.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    actorId: DataTypes.UUID,
    actorName: DataTypes.STRING,
    action: { type: DataTypes.STRING, allowNull: false },
    resource: { type: DataTypes.STRING, allowNull: false },
    resourceId: DataTypes.STRING,
    metadata: DataTypes.JSON,
  },
  { sequelize, modelName: "AuditLog", tableName: "audit_logs" },
);

module.exports = AuditLog;
