const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: "default", unique: true },
    siteName: { type: String, default: "AirLink eSIM" },
    logoUrl: String,
    faviconUrl: String,
    locales: { type: [String], default: ["vi", "en"] },
    defaultLocale: { type: String, default: "vi" },
    seo: {
      title: String,
      description: String,
      keywords: { type: [String], default: [] },
    },
    contact: {
      email: String,
      phone: String,
      address: String,
    },
    socialLinks: { type: mongoose.Schema.Types.Mixed, default: {} },
    features: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

settingsSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.singleton;
    return ret;
  },
});

module.exports = mongoose.model("Settings", settingsSchema);
