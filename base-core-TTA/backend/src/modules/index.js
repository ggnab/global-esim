// Nạp model của mọi module rồi khai báo quan hệ liên-module giữa chúng —
// require một lần từ shared/lib/db.js#connectDb() trước khi bất cứ service
// nào chạm tới DB. Quan hệ nội-module (nếu có) nên khai báo ngay trong
// module đó; file này chỉ lo phần bắc cầu giữa các module khác nhau.
const User = require("./auth/user.model");
const SimPlan = require("./catalog/sim-plan.model");
const Order = require("./orders/order.model");
const OrderItem = require("./orders/order-item.model");
const PurchasedEsim = require("./esims/purchased-esim.model");
const SupportRequest = require("./support-requests/support-request.model");
const SupportMessage = require("./support-requests/support-message.model");
const Settings = require("./settings/settings.model");
const AuditLog = require("./audit/audit-log.model");

Order.hasMany(OrderItem, { as: "items", foreignKey: "orderId", onDelete: "CASCADE" });
OrderItem.belongsTo(Order, { foreignKey: "orderId" });

// Không cascade xoá — eSIM đã cấp là hồ sơ cần giữ lại dù đơn có bị xoá sau
// này (hiện chưa có route xoá đơn, nhưng khai báo đúng ràng buộc từ đầu).
// Phải khai onDelete tường minh: Sequelize tự chọn CASCADE khi FK NOT NULL
// nếu không nói rõ, ngược với ý muốn ở đây.
Order.hasMany(PurchasedEsim, { as: "esims", foreignKey: "orderId", onDelete: "RESTRICT" });
PurchasedEsim.belongsTo(Order, { foreignKey: "orderId" });

SupportRequest.hasMany(SupportMessage, { as: "messages", foreignKey: "supportRequestId", onDelete: "CASCADE" });
SupportMessage.belongsTo(SupportRequest, { foreignKey: "supportRequestId" });

module.exports = { User, SimPlan, Order, OrderItem, PurchasedEsim, SupportRequest, SupportMessage, Settings, AuditLog };
