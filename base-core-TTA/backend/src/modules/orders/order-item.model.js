const { Model, DataTypes } = require("sequelize");
const { sequelize } = require("../../shared/lib/db");

/** Dòng gói trong một đơn hàng — chụp lại (snapshot) thông tin gói tại thời
 *  điểm mua, không tham chiếu sống tới sim_plans (giá/tên gói đổi sau không
 *  làm sai lệch đơn cũ). Không có `id`/`orderId` trong JSON trả về — chỉ là
 *  chi tiết lưu trữ nội bộ, phía client chỉ cần đọc `order.items[]`. */
class OrderItem extends Model {
  toJSON() {
    const values = { ...this.get() };
    delete values.id;
    delete values.orderId;
    delete values.createdAt;
    delete values.updatedAt;
    return values;
  }
}

OrderItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    orderId: { type: DataTypes.UUID, allowNull: false },
    simPlanId: { type: DataTypes.STRING, allowNull: false },
    planTitle: { type: DataTypes.STRING, allowNull: false },
    country: DataTypes.STRING,
    flag: DataTypes.STRING,
    priceVnd: { type: DataTypes.INTEGER, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    validityDays: DataTypes.INTEGER,
    dataTotalGb: DataTypes.FLOAT,
    carriers: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  },
  { sequelize, modelName: "OrderItem", tableName: "order_items", timestamps: false, indexes: [{ fields: ["orderId"] }] },
);

module.exports = OrderItem;
