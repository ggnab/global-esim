const { z } = require("zod");

const updateSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  faviconUrl: z.string().trim().max(500).optional(),
  locales: z.array(z.string().trim().max(10)).optional(),
  defaultLocale: z.string().trim().max(10).optional(),
  seo: z
    .object({
      title: z.string().trim().max(120).optional(),
      description: z.string().trim().max(300).optional(),
      keywords: z.array(z.string().trim().max(60)).optional(),
    })
    .optional(),
  contact: z
    .object({
      email: z.string().trim().email().optional(),
      phone: z.string().trim().max(30).optional(),
      address: z.string().trim().max(255).optional(),
    })
    .optional(),
  socialLinks: z.record(z.string(), z.string()).optional(),
  features: z.record(z.string(), z.boolean()).optional(),
});

module.exports = { updateSettingsSchema };
