const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class SupportRequest extends Model {
  toJSON() {
    const values = { ...this.get() };
    // `messages` chỉ có khi include: [{ model: SupportMessage, as: "messages" }]
    if (Array.isArray(this.messages)) values.messages = this.messages.map((m) => m.toJSON());
    return values;
  }
}

SupportRequest.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    // Không bắt buộc: yêu cầu gửi từ trang tài khoản luôn gắn một đơn hàng,
    // còn tin nhắn mở từ khung chat nổi (mọi trang) là hỏi đáp chung, không
    // có đơn cụ thể nào cả.
    orderId: { type: DataTypes.UUID, allowNull: true },
    status: { type: DataTypes.ENUM("open", "resolved"), defaultValue: "open" },
  },
  {
    sequelize,
    modelName: "SupportRequest",
    tableName: "support_requests",
    indexes: [{ fields: ["userId"] }, { fields: ["orderId"] }],
  },
);

module.exports = SupportRequest;
