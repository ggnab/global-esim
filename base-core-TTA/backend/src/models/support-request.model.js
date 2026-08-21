const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderId: { type: String, required: true },
    senderRole: { type: String, enum: ["customer", "admin"], required: true },
    senderName: { type: String, required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const supportRequestSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    // Không bắt buộc: yêu cầu gửi từ trang tài khoản luôn gắn một đơn hàng,
    // còn tin nhắn mở từ khung chat nổi (mọi trang) là hỏi đáp chung, không
    // có đơn cụ thể nào cả.
    orderId: { type: String, index: true },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
    messages: { type: [messageSchema], validate: (v) => v.length > 0 },
  },
  { timestamps: true },
);

supportRequestSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model("SupportRequest", supportRequestSchema);
