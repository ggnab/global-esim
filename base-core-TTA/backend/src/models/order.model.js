const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    simPlanId: { type: String, required: true },
    planTitle: { type: String, required: true },
    country: String,
    flag: String,
    priceVnd: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    validityDays: Number,
    dataTotalGb: Number,
    carriers: [String],
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    totalVnd: { type: Number, required: true, min: 0 },
    // Chỉ còn thanh toán online. "cod" đã bị loại khỏi enum nên đơn cũ mang giá
    // trị đó vẫn ĐỌC được, nhưng lưu lại sẽ bị Mongoose chặn — xem README nếu
    // cần chuyển đổi dữ liệu cũ.
    paymentMethod: { type: String, enum: ["bank_transfer"], required: true },
    status: { type: String, enum: ["pending_payment", "paid", "cancelled"], default: "pending_payment" },
    paidAt: Date,
    cancelledAt: Date,
  },
  { timestamps: true },
);

orderSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model("Order", orderSchema);
