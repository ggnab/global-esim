const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class User extends Model {
  toJSON() {
    const values = { ...this.get() };
    delete values.passwordHash;
    delete values.tokenVersion;
    delete values.resetOtpHash;
    delete values.resetOtpExpiresAt;
    return values;
  }
}

User.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      set(value) {
        this.setDataValue("name", typeof value === "string" ? value.trim() : value);
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue("email", typeof value === "string" ? value.trim().toLowerCase() : value);
      },
    },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    phone: DataTypes.STRING,
    avatar: DataTypes.STRING,
    role: { type: DataTypes.ENUM("customer", "admin", "super_admin"), defaultValue: "customer" },
    status: { type: DataTypes.ENUM("active", "locked", "disabled"), defaultValue: "active" },
    tokenVersion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    locale: { type: DataTypes.STRING, defaultValue: "vi" },
    timezone: DataTypes.STRING,
    resetOtpHash: DataTypes.STRING,
    resetOtpExpiresAt: DataTypes.DATE,
  },
  { sequelize, modelName: "User", tableName: "users" },
);

module.exports = User;
