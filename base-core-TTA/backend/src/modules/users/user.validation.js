const { z } = require("zod");

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  avatar: z.string().trim().max(500).optional(),
  locale: z.string().trim().max(10).optional(),
  timezone: z.string().trim().max(60).optional(),
});

module.exports = { updateProfileSchema };
