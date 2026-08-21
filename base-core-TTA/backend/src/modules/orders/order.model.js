const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

class Order extends Model {
  toJSON() {
    const values = { ...this.get() };
    // `items` chỉ có khi truy vấn kèm include: [{ model: OrderItem, as: "items" }]
    // — nơi gọi phải luôn include, xem order.service.js.
    if (Array.isArray(this.items)) values.items = this.items.map((item) => item.toJSON());
    return values;
  }
}

Order.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    totalVnd: { type: DataTypes.INTEGER, allowNull: false },
    paymentMethod: { type: DataTypes.ENUM("bank_transfer"), allowNull: false },
    status: { type: DataTypes.ENUM("pending_payment", "paid", "cancelled"), defaultValue: "pending_payment" },
    paidAt: DataTypes.DATE,
    cancelledAt: DataTypes.DATE,
  },
  { sequelize, modelName: "Order", tableName: "orders", indexes: [{ fields: ["userId"] }] },
);

module.exports = Order;
