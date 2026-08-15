const mongoose = require("mongoose");

const purchasedEsimSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    orderId: { type: String, required: true, index: true },
    simPlanId: { type: String, required: true },
    planTitle: { type: String, required: true },
    country: String,
    flag: String,
    iccid: { type: String, required: true },
    smdpAddress: { type: String, required: true },
    activationCode: { type: String, required: true },
    qrCodeData: { type: String, required: true }, // data:image/png;base64,...
    status: { type: String, enum: ["pending", "active", "expired"], default: "pending" },
    purchaseDate: { type: Date, default: Date.now },
    activationDate: Date,
    expiryDate: { type: Date, required: true },
    dataTotalGb: { type: Number, default: 0 },
    dataUsedGb: { type: Number, default: 0 },
    totalDays: { type: Number, default: 0 },
    carrier: String,
  },
  { timestamps: true },
);

purchasedEsimSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model("PurchasedEsim", purchasedEsimSchema);
