const mongoose = require("mongoose");

const simPlanSchema = new mongoose.Schema(
  {
    _id: { type: String }, // admin-chosen slug, e.g. "esim-nhat-ban-5g"
    country: { type: String, required: true },
    countryCode: String,
    flag: { type: String, default: "🌐" },
    region: { type: String, enum: ["ASIA", "EUROPE", "AMERICAS", "GLOBAL"], required: true },
    title: { type: String, required: true },
    dataAmount: String,
    dataAmountGb: { type: Number, default: 0 },
    validityDays: { type: Number, default: 0 },
    networkSpeed: String,
    carriers: { type: [String], default: [] },
    priceVnd: { type: Number, required: true, min: 0 },
    originalPriceVnd: { type: Number, default: 0 },
    features: { type: [String], default: [] },
    coverageDetails: String,
    isBestSeller: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    createdById: { type: String, required: true },
    createdByName: { type: String, required: true },
  },
  { timestamps: true, _id: false },
);

simPlanSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model("SimPlan", simPlanSchema);
